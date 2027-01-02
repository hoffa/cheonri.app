import { road } from "./crossings.ts";
import { sites } from "./buildings.ts";

// World coordinates keep the verge continuous across tile boundaries.
// Displace long stretches gently, with smaller nicks between them.
function wear(x: number, z: number) {
  return (
    0.2 * Math.sin(x * 0.76 + z * 1.17) +
    0.105 * Math.sin(x * 2.4 - z * 2.75) +
    0.06 * Math.sin(x * 6.6 + z * 7.3)
  );
}

export function paintPaths(
  c: CanvasRenderingContext2D,
  color: string,
  center: number,
  width: number,
) {
  c.save();
  c.fillStyle = color;
  c.strokeStyle = color;

  c.lineCap = "round";
  const flecks = new Path2D();
  let spread = 0;
  const near = (x: number, r = 0) => Math.abs(x - center) <= width / 2 + r + 2;
  // Continue past the tile so closing the shape never paints an end cap at a seam.
  const west = Math.max(road.west, Math.floor(center - width / 2) - 3);
  const east = Math.min(road.east, Math.ceil(center + width / 2) + 3);

  function edge(x: number, z: number, nx: number, nz: number, start = false) {
    const d = wear(x, z) - 0.38 + spread;
    const u = x + d * nx;
    const v = z + d * nz;
    if (start) {
      c.moveTo(u, v);
    } else {
      c.lineTo(u, v);
    }

    if (spread !== 0) {
      return;
    }

    let seed = 1 + Math.abs(Math.floor(x * 123716 + z * 712538));
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 3; i++) {
      const offset = 0.16 + rand() * 0.85;
      flecks.rect(
        u + offset * nx - rand() * 0.21,
        v + offset * nz - rand() * 0.14,
        0.09 + rand() * 0.19,
        0.08 + rand() * 0.11,
      );
    }
  }

  function clearing(x: number, z: number, w: number, h: number) {
    if (!near(x, w)) {
      return;
    }

    const steps = Math.ceil(20 * w);
    for (let i = 0; i < steps; i++) {
      const a = (i * Math.PI * 2) / steps;
      const dx = Math.cos(a);
      const dz = Math.sin(a);
      edge(x + w * dx, z + h * dz, dx, dz, i === 0);
    }

    c.closePath();
  }

  function lane(x: number, z: number, endX: number, endZ: number, r: number) {
    const dx = endX - x;
    const dz = endZ - z;
    const length = Math.hypot(dx, dz);
    if (!length) {
      return;
    }

    const steps = Math.ceil(length * 3);
    for (const side of [-1, 1]) {
      const nx = (-side * dz) / length;
      const nz = (side * dx) / length;
      for (let i = 0; i <= steps; i++) {
        const t = side < 0 ? i / steps : 1 - i / steps;
        edge(
          x + t * dx + r * nx,
          z + t * dz + r * nz,
          nx,
          nz,
          side < 0 && i === 0,
        );
      }
    }

    c.closePath();
  }

  const garden = new Path2D();
  garden.moveTo(0, 3);
  garden.bezierCurveTo(-0.25, 5, -3.6, 6.3, -4.55, 9.4);
  // Several passes of lighter wear leave grass or snow showing through.
  for (const [band, opacity] of [
    [1.64, 0.22],
    [1.02, 0.46],
    [0.48, 0.74],
    [0, 1],
  ] as const) {
    c.globalAlpha = opacity;
    spread = band / 2;
    c.beginPath();
    lane(west, road.z, east, road.z, road.width / 2);
    for (const x of [road.west, road.east]) {
      clearing(x, road.z, road.width / 2, road.width / 2);
    }

    clearing(0, -0.5, 7.44, 5.54);
    for (const x of road.clearings) {
      clearing(x, road.z, 7, 3.34);
    }

    for (const house of sites) {
      if (!near(house.x)) {
        continue;
      }

      lane(house.x, road.z, house.x, house.z, 1.05);
    }

    c.fill();
    c.lineWidth = 1.34 + band;
    c.stroke(garden);
  }

  c.globalAlpha = 0.5;
  c.fill(flecks);
  c.restore();
}
