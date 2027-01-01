import { groundStamp } from "./ground-stamp.ts";
import { radialMask } from "./contact.ts";
import { detailReach } from "./terrain.ts";
import { sceneryGroup } from "./visibility.ts";
import { elevation } from "./crossings.ts";
import * as T from "three";
import { furnishings, sites, houses } from "./layout.ts";
import { Model } from "./model.ts";
import { minutesPerDay } from "./simulation/story.ts";
import type { createWalker } from "./walk.ts";

export function lamplight(minutes: number) {
  const hour = (minutes % minutesPerDay) / 60;

  return Math.min(1, Math.max(0, 7 - hour, hour - 17));
}

function handLamp() {
  const model = new Model();
  for (const side of [-1, 1]) {
    model.add(0, side * 0.175, 0, 0.32, 0.056, 0.32, 0xa33123);
    model.add(side * 0.11, 0.29, 0, 0.024, 0.23, 0.024, 0x522719);
  }

  model.add(0, 0.405, 0, 0.24, 0.03, 0.04, 0x522719);
  model.add(0, 0, 0, 0.25, 0.31, 0.25, 0xffec8a);

  return new T.Mesh(
    model.finish(),
    new T.MeshBasicMaterial({ vertexColors: true }),
  );
}

// Fixed village pools and camera-facing paper glows share one batch.
export function lanterns(scene: T.Scene, world: T.Group) {
  const posts = furnishings.filter((f) => f.kind === "lantern");
  const entrances = sites
    .filter((s) => s.style === "choga" || s.style === "giwa")
    .map((s) => {
      const offset = houses[s.style].depth / 2 + 0.65;

      return {
        x: s.x + Math.sin(s.yaw) * offset,
        z: s.z + Math.cos(s.yaw) * offset,
      };
    });
  const paper = handLamp();
  const poolRadius = 3.05;
  const light = new T.MeshBasicMaterial({
    fog: false,
    map: radialMask([255, 185, 123, 78, 41, 18]),
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  // The moving pool owns its tint. The fixed batch uses instance colours.
  const carried = groundStamp(poolRadius, light.clone());
  carried.mesh.renderOrder = 1;
  world.add(carried.mesh);
  const glow = new T.InstancedMesh(
    new T.PlaneGeometry(),
    light,
    2 * (posts.length + 1) + entrances.length,
  );
  glow.frustumCulled = false;
  glow.renderOrder = 2;
  const details = sceneryGroup();
  details.add(paper, glow);
  scene.add(details);
  const stamp = new T.Object3D();
  const tint = new T.Color();

  function pool(x: number, z: number, amount: number, base: number) {
    stamp.position.set(x, base + 0.025, z);
    stamp.rotation.set(-Math.PI / 2, 0, 0);
    stamp.scale.setScalar(2 * poolRadius);
    stamp.updateMatrix();
    glow.setMatrixAt(glow.count, stamp.matrix);
    glow.setColorAt(
      glow.count++,
      tint.set(0xffad49).multiplyScalar(amount * 0.15),
    );
  }

  const facing = new T.Quaternion();

  function halo(x: number, y: number, z: number, amount: number) {
    stamp.position.set(x, y, z);
    stamp.quaternion.copy(facing);
    // Keep the luminous paper just in front of the opaque lantern housing.
    stamp.translateZ(0.41);
    stamp.scale.setScalar(1.85);
    stamp.updateMatrix();
    glow.setMatrixAt(glow.count, stamp.matrix);
    glow.setColorAt(
      glow.count++,
      tint.set(0xffbb56).multiplyScalar(amount * 0.55),
    );
  }

  return (
    player: ReturnType<typeof createWalker>,
    strength: number,
    held: boolean,
    dining: boolean,
    camera: T.Camera,
  ) => {
    facing.copy(camera.quaternion);
    paper.visible = held || dining;
    carried.mesh.visible = held && !dining;
    glow.visible = held || dining || strength > 0;
    if (!glow.visible) {
      return;
    }

    glow.count = 0;
    if (dining) {
      paper.rotation.y = 0;
      paper.position.set(-1, 0.21, -0.91);
      pool(-1, -0.91, 1, 0);
      halo(-1, 0.21, -0.91, 1);
    } else if (held) {
      paper.rotation.y = player.facing;
      paper.position.set(0.532, 0.415, 0.046).applyQuaternion(paper.quaternion);
      carried.place(player.x + paper.position.x, player.z + paper.position.z);
      const amount = 0.35 + 0.65 * strength;
      carried.mesh.material.color.set(0xffad49).multiplyScalar(amount * 0.16);
      halo(paper.position.x, 0.415, paper.position.z, amount);
    }
    if (strength > 0) {
      const ground = -elevation(player);
      for (const door of entrances) {
        const x = door.x - player.x;
        const z = door.z - player.z;
        if (x * x + z * z < detailReach ** 2) {
          pool(x, z, strength * 1.95, ground);
        }
      }

      for (const post of posts) {
        const x = post.x - player.x;
        const z = post.z - player.z;
        if (x * x + z * z < detailReach ** 2) {
          pool(x, z, strength, ground);
          halo(x, 1.59 + ground, z, strength);
        }
      }
    }

    glow.instanceMatrix.needsUpdate = true;
    if (glow.instanceColor) {
      glow.instanceColor.needsUpdate = true;
    }
  };
}
