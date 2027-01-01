import { houses, type Site, type Bounds } from "./buildings.ts";
import type { Direction } from "./walk.ts";

export const deck = 0.59;
export const tableZ = -1.22;
const count = 3;
export const stairs = { width: 2, tread: 0.4, count, rise: deck / (count + 1) };
const w = houses.jeongja.width / 2;
const d = houses.jeongja.depth / 2;
const run = count * stairs.tread;
const foot = run + stairs.tread / 2;

export function pavilionStep(i: number) {
  return {
    z: d + (i + 0.5) * stairs.tread,
    y: (stairs.count - i) * stairs.rise,
  };
}

// Quarter turns keep the footprints axis-aligned. Use the same local
// coordinates as the model, with the entrance toward positive Z.
export function pavilionBarriers(site: Site): Bounds[] {
  const { frontX: s, frontZ: c } = site;

  function box(x: number, z: number, halfX: number, halfZ: number) {
    return {
      x: site.x + c * x + s * z,
      z: site.z + c * z - s * x,
      halfX: c ? halfX : halfZ,
      halfZ: c ? halfZ : halfX,
    };
  }

  const barriers = [box(0, -d + 0.19, w, 0.19), box(0, tableZ, 0.67, 0.435)];
  const opening = stairs.width / 2;
  for (const sign of [-1, 1]) {
    barriers.push(
      box(sign * (w - 0.23), 0, 0.23, d),
      box((sign * (w + opening)) / 2, d - 0.19, (w - opening) / 2, 0.19),
      box(sign * (opening + 0.04), d + run / 2, 0.04, run / 2),
    );
  }

  return barriers;
}

export function deckHeight(site: Site, p: Direction) {
  const dx = p.x - site.x;
  const dz = p.z - site.z;
  if (Math.abs(dx) > site.halfX + foot || Math.abs(dz) > site.halfZ + foot) {
    return;
  }

  const { frontX: s, frontZ: c } = site;
  const x = Math.abs(c * dx - s * dz);
  const z = s * dx + c * dz;

  // Interpolate through tread centres, including half a tread of level
  // approach at either end so neither the camera nor the pet snaps.
  if (x <= stairs.width / 2 && z > d - stairs.tread / 2 && z < d + foot) {
    return ((d + foot - z) / stairs.tread) * stairs.rise;
  }
  if (x <= w && Math.abs(z) <= d) {
    return deck;
  }

  return undefined;
}
