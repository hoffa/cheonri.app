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

// A single transparent batch for soft pools and camera-facing paper glows.
export function lanterns(scene: T.Scene) {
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
  const tile = document.createElement("canvas");
  tile.width = 64;
  tile.height = 64;
  const ctx = tile.getContext("2d");
  if (!ctx) {
    throw new Error("Missing light texture context");
  }

  const fade = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  fade.addColorStop(0, "#fff");
  fade.addColorStop(0.32, "#ffffff85");
  fade.addColorStop(1, "#ffffff00");
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, 64, 64);
  const glow = new T.InstancedMesh(
    new T.PlaneGeometry(),
    new T.MeshBasicMaterial({
      map: new T.CanvasTexture(tile),
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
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
    stamp.scale.setScalar(6.1);
    stamp.updateMatrix();
    glow.setMatrixAt(glow.count, stamp.matrix);
    glow.setColorAt(
      glow.count++,
      tint.set(0xffad49).multiplyScalar(amount * 0.15),
    );
  }

  const facing = new T.Quaternion();

  function add(x: number, y: number, z: number, amount: number, base = 0) {
    pool(x, z, amount, base);
    stamp.position.y = base + y;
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
    glow.visible = held || strength > 0;
    if (!glow.visible) {
      return;
    }

    glow.count = 0;
    if (dining) {
      paper.rotation.y = 0;
      paper.position.set(-1, 0.21, -0.91);
      add(-1, 0.21, -0.91, 1);
    } else if (held) {
      paper.rotation.y = player.facing;
      paper.position.set(0.532, 0.415, 0.046).applyQuaternion(paper.quaternion);
      add(paper.position.x, 0.415, paper.position.z, 0.35 + 0.65 * strength);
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
          add(x, 1.59, z, strength, ground);
        }
      }
    }

    glow.instanceMatrix.needsUpdate = true;
    if (glow.instanceColor) {
      glow.instanceColor.needsUpdate = true;
    }
  };
}
