import * as T from "three";
import { trees } from "./layout.ts";
import type { Season } from "./seasons.ts";

// One opaque batch for the village. Wind runs on the existing smoke clock.
export function breeze() {
  const plums = trees.filter((t) => t.species === "plum");
  const flakes = 220;
  const mesh = new T.InstancedMesh(
    new T.OctahedronGeometry(1),
    new T.MeshBasicMaterial(),
    Math.max(flakes, plums.length * 8),
  );
  mesh.frustumCulled = false;
  const pose = new T.Object3D();
  const tint = new T.Color();
  let season: Season = "spring";

  function update(time: number, center = 0, altitude = 0, zCenter = 0) {
    let n = 0;

    function mote(
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      angle: number,
    ) {
      pose.position.set(x, y, z);
      pose.rotation.set(0, 0, angle);
      pose.scale.set(w, h, w * 0.67);
      pose.updateMatrix();
      mesh.setMatrixAt(n++, pose.matrix);
    }

    if (season === "winter") {
      const alpine = altitude > 2 || Math.abs(zCenter) > 5;
      const span = alpine ? 32 : 94;
      for (let i = 0; i < flakes; i++) {
        const phase = time * 0.73 + i * 0.387;
        mote(
          ((i * 13.63 - (center % span) + span) % span) -
            span / 2 +
            center +
            Math.sin(phase),
          alpine ? altitude + 6 - (phase % 9) : 6 - (phase % 6),
          alpine
            ? ((i * 8.39 - (zCenter % 24) + 24) % 24) - 12 + zCenter
            : ((i * 8.39) % 34) - 17,
          0.055,
          0.065,
          0,
        );
      }
    } else {
      for (const [i, t] of plums.entries()) {
        if (Math.abs(t.x - center) > 35) {
          continue;
        }
        if (season === "summer") {
          const a = time * 0.74 + i * 3.37;
          const x = t.x + Math.cos(a) * 1.82;
          const y = 0.82 + 0.37 * Math.sin(a * 2.7);
          const z = t.z + Math.sin(a) * 1.82;
          const spread = 0.055 + Math.sin(time * 12 + i) * 0.038;
          for (const s of [-1, 1]) {
            mote(x + s * spread, y, z, spread, 0.111, -s * 0.56);
          }
        } else {
          for (let j = 0; j < 8; j++) {
            const phase = i * 1.32 + j * 2.41;
            const age = (time * 0.16 + phase) % 1;
            const x =
              t.x +
              1.49 * Math.sin(phase * 4) +
              age * 1.86 +
              0.31 * Math.sin(age * 11);
            const y = 3.33 * t.scale * (1 - age);
            const z = t.z + 1.73 * Math.cos(phase * 5) + 0.41 * age;
            const w = season === "spring" ? 0.068 : 0.088;
            mote(x, y, z, w, w * 0.63, phase + time * 2);
          }
        }
      }
    }

    mesh.count = n;
    mesh.instanceMatrix.needsUpdate = true;
  }

  const shades = {
    spring: [0xffadb8, 0xffdfce],
    summer: [0xffdb53, 0xffdb53],
    autumn: [0xde5227, 0xff9c2f],
    winter: [0xffffff, 0xffffff],
  } as const;

  function change(next: Season, time: number) {
    season = next;
    update(time);
    const [a, b] = shades[season];
    for (let i = 0; i < mesh.instanceMatrix.count; i++) {
      mesh.setColorAt(i, tint.set(i % 2 ? a : b));
    }

    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }
  }

  change(season, 0);

  return { mesh, update, change };
}
