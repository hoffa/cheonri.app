import type { Season } from "./seasons.ts";
import * as T from "three";
import { pond } from "./layout.ts";
import { Model } from "./model.ts";

// Walk the exposed edges of each water row. Short ledges and larger
// horizontal gaps receive the same spacing as the sides of the pond.
export function bankGeometry() {
  const model = new Model();
  const rock = new T.IcosahedronGeometry(0.5);
  let index = 0;

  function edge(x: number, z: number, dx: number, dz: number) {
    const count = Math.ceil(Math.hypot(dx, dz) / 0.46);
    for (let i = 0; i < count; i++) {
      const u = (i + 0.5) / count;
      const px = x + u * dx + Math.sin(index * 12.1) * 0.071;
      const pz = z + u * dz + Math.cos(index * 4.7) * 0.071;
      const size = 0.51 + Math.sin(index * 5.41) * 0.136;
      const tone =
        [0x83796b, 0x9d947d, 0x737663, 0xb3aa90][index % 4] ?? 0x948677;
      model.add(px, 0.012, pz, size * 1.3, size * 0.71, size, tone, rock);
      if (index % 3 === 0) {
        model.add(px, 0.13, pz, size * 0.94, 0.187, size * 0.8, 0x838c45, rock);
      }
      if (index % 7 === 1) {
        for (let j = -2; j <= 2; j++) {
          const h = 0.36 + Math.cos(j + index) * 0.14;
          model.add(
            px + j * 0.057,
            0.1 + h / 2,
            pz + j * 0.03,
            0.065,
            h,
            0.058,
            j % 2 ? 0x638042 : 0x91a748,
          );
        }
      }

      index++;
    }
  }

  pond.forEach((b, i) => {
    const left = b.x - b.halfX;
    const right = b.x + b.halfX;
    const north = b.z - b.halfZ;
    edge(left, north, 0, 2 * b.halfZ);
    edge(right, north, 0, 2 * b.halfZ);
    const previous = pond[i - 1];
    if (previous) {
      edge(left, north, previous.x - previous.halfX - left, 0);
      edge(right, north, previous.x + previous.halfX - right, 0);
    } else {
      edge(left, north, 2 * b.halfX, 0);
    }
    if (i === pond.length - 1) {
      edge(left, b.z + b.halfZ, 2 * b.halfX, 0);
    }
  });

  return model.finish();
}

// Paint stepped shallows, dark reflections and bright ripples at the
// resolution of the yard texture. No per-frame water pass is needed.
export function paintPond(c: CanvasRenderingContext2D, season: Season) {
  c.save();
  const shoreline = new Path2D();
  for (const b of pond) {
    shoreline.rect(b.x - b.halfX, b.z - b.halfZ, b.halfX * 2, b.halfZ * 2);
  }

  c.strokeStyle = "#66583880";
  c.lineWidth = 0.6;
  c.stroke(shoreline);
  c.clip(shoreline);
  c.fillStyle = "#395f57";
  c.fill(shoreline);
  for (const [i, b] of pond.entries()) {
    const west = b.x - b.halfX;
    const east = b.x + b.halfX;
    const depth = Math.min(i, pond.length - 1 - i);
    for (let j = 0; j < 8; j++) {
      const z = b.z - b.halfZ + j / 16;
      const shift = Math.sin(z * 8.3) * 0.15 + Math.sin(j * 4.23) * 0.09;
      const start = west + 0.22 + shift;
      const end = east - 0.18 + shift;

      function band(x: number, right: number, tint: string) {
        c.fillStyle = tint;
        if (right > x) {
          c.fillRect(x, z, right - x, 0.072);
        }
      }

      band(start, end, "#85b4a0");
      if (depth >= 1) {
        band(start + 0.37, end - 0.26, "#58978b");
      }
      if (depth >= 2) {
        band(start + 0.85, end - 0.79, "#40817f");
      }
      if (depth >= 3) {
        band(start + 1.51, end - 1.52, "#376f77");
      }
      // Broken plum and pine reflections at the two banks.
      if (i >= 3 && i < 9) {
        const w = 0.91 + 0.27 * Math.cos(5 * z) + shift;
        band(west, start + w, "#386b61");
        if (j % 3 !== 0) {
          band(start + 0.08, start + w * 0.71, "#687b67");
        }
        if (j === 2 || j === 6) {
          band(start + 0.22, start + 0.57, "#c09a87");
        }
      }
      if (i < 6) {
        band(end - 0.76 - Math.sin(z * 5) * 0.38 - shift, east, "#305e56");
      }
    }
  }

  for (let i = 0; i < 76; i++) {
    const x = 2.1 + 3.58 * Math.sin(i * 7.17);
    const z = 7.15 + ((i * 1.758) % 5.14);
    c.fillStyle = i % 5 ? "#7ab1acb3" : "#ffedbfbd";
    c.fillRect(x, z, 0.14 + (i % 4) * 0.11, 0.063);
  }

  if (season === "winter") {
    c.fillStyle = "#aed5eee0";
    c.fill(shoreline);
    c.fillStyle = "#f0faff";
    for (let i = 0; i < 38; i++) {
      c.fillRect(
        2 + Math.sin(i * 5.75) * 3.9,
        7 + ((i * 1.38) % 5.4),
        0.28 + (i % 5) * 0.18,
        0.085,
      );
    }

    c.restore();

    return;
  }

  function pad(x: number, z: number, r: number, flower = false) {
    c.fillStyle = "#2d5652";
    c.beginPath();
    c.arc(x, z + 0.08, r, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = flower ? "#78964a" : "#a6b85a";
    c.beginPath();
    c.moveTo(x, z);
    c.arc(x, z, r, 0.55, 6.24);
    c.fill();
    c.fillStyle = "#c0cf69";
    c.fillRect(x - r * 0.68, z - r * 0.55, r * 0.8, 0.065);
    if (flower && season === "summer") {
      c.fillStyle = "#b84e63";
      c.fillRect(x - 0.23, z - 0.045, 0.46, 0.15);
      c.fillStyle = "#f28d9a";
      c.fillRect(x - 0.24, z - 0.16, 0.48, 0.16);
      c.fillStyle = "#ffd8c9";
      c.fillRect(x - 0.085, z - 0.3, 0.17, 0.26);
      c.fillRect(x - 0.19, z - 0.22, 0.11, 0.1);
      c.fillRect(x + 0.08, z - 0.22, 0.11, 0.1);
      c.fillStyle = "#ffdc6d";
      c.fillRect(x - 0.09, z - 0.075, 0.18, 0.11);
    }
  }

  pad(-0.6, 8.88, 0.36, true);
  pad(-0.21, 8.22, 0.24);
  pad(-0.98, 9.46, 0.2);
  pad(2.2, 7.78, 0.29, true);
  pad(2.68, 7.92, 0.19);
  pad(1.54, 7.52, 0.18);
  pad(4.84, 9.72, 0.33, true);
  pad(5.12, 10.24, 0.18);
  pad(4.34, 9.35, 0.24);
  pad(3.71, 11.3, 0.34, true);
  pad(3.16, 11.63, 0.2);
  pad(1.63, 10.96, 0.24);
  pad(1.1, 10.71, 0.15);
  c.restore();
}
