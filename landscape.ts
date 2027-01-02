import { inCourt, courtBlocked } from "./content/temple.ts";
import { distance } from "./paths.ts";
import { places, summit, river } from "./content/landscape.ts";
import { nearestPath } from "./trails.ts";
import {
  heightAt,
  riverX,
  slopeAt,
  villageClearance,
  inRiver,
} from "./terrain.ts";
import type { Direction } from "./walk.ts";

export const cellSize = 8;
export function seedFor(x: number, z: number) {
  let seed =
    (Math.imul(x, 73856093) ^ Math.imul(z, 19349663) ^ 1597334677) >>> 0;

  return () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}

// One candidate inset from each cell edge. A collision query therefore
// inspects a single cell, even when walking across a chunk boundary.
export function feature(i: number, j: number) {
  const rand = seedFor(i, j);
  const x = i * cellSize + 2 + rand() * 4;
  const z = j * cellSize + 2 + rand() * 4;
  if (
    inCourt(x, z) ||
    villageClearance(x, z) < 4 ||
    Math.abs(x - riverX(z)) < river.halfWidth + 2 ||
    nearestPath({ x, z }).gap < 3.4 ||
    places.some((p) => distance(p, { x, z }) < 3)
  ) {
    return;
  }

  const y = heightAt(x, z);
  const grove = Math.sin(x * 0.045) + Math.cos(z * 0.056);
  const scale = 0.85 + rand() * 0.54;
  if (y > 570 || slopeAt(x, z) > 0.44 || rand() < 0.14) {
    if (rand() < 0.45) {
      return;
    }

    return { kind: "rock" as const, x, y, z, scale, radius: scale * 0.76 };
  }
  if (rand() > 0.56 + grove * 0.22) {
    return;
  }

  const kind = y > 350 || rand() < 0.69 ? "pine" : "plum";

  return { kind, x, y, z, scale, radius: scale * 0.2 } as const;
}

export type Feature = NonNullable<ReturnType<typeof feature>>;

// Keep collision independent of renderer residency. Bound lookups for
// repeated footsteps without retaining a history of the journey.
const cells = new Map<number, Feature | undefined>();
export function passable(x: number, z: number) {
  if (inRiver(x, z) || (inCourt(x, z) && courtBlocked(x, z))) {
    return false;
  }
  if (villageClearance(x, z) === 0) {
    return true;
  }
  if (slopeAt(x, z) > 0.66) {
    return false;
  }
  if (Math.hypot(x - summit.x, z - summit.z + 2.8) < 1.1) {
    return false;
  }

  const i = Math.floor(x / cellSize);
  const j = Math.floor(z / cellSize);
  const key = i * 65536 + j;
  if (!cells.has(key)) {
    if (cells.size >= 64) {
      cells.clear();
    }

    cells.set(key, feature(i, j));
  }

  const prop = cells.get(key);

  return !prop || Math.hypot(x - prop.x, z - prop.z) > prop.radius + 0.5;
}

export function constrainTerrain(p: Direction, x: number, z: number) {
  if (!passable(p.x, z)) {
    p.x = x;
  }
  if (!passable(p.x, p.z)) {
    p.z = z;
  }
}
