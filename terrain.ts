import { temple } from "./content/temple.ts";
import { peaks, river, villageFloor } from "./content/landscape.ts";
import type { Direction } from "./walk.ts";

// All chunks and the simulation sample the same two-metre lattice.
export const spacing = 2;
export const tileSize = 32;
export const tileRadius = 2;
// The walker can be half a tile away from the centre of the stream.
export const detailReach = tileRadius * tileSize;

export function riverX(z: number) {
  const t = Math.max(0, Math.abs(z) - river.straight);

  return river.x + Math.sin(t / 61) * Math.min(river.bend, (t * t) / 260);
}

export function villageClearance(x: number, z: number) {
  return Math.max(
    0,
    villageFloor.west - x,
    x - villageFloor.east,
    villageFloor.north - z,
    z - villageFloor.south,
  );
}

function naturalHeight(x: number, z: number) {
  const edge = villageClearance(x, z);
  if (edge === 0) {
    return 0;
  }

  const bank = Math.max(0, Math.abs(x - riverX(z)) - river.halfWidth - 2);
  if (bank === 0) {
    return 0;
  }

  let h = 0;
  let fade = 1;
  for (const peak of peaks) {
    const sq = (x - peak.x) ** 2 + (z - peak.z) ** 2;
    if (sq >= peak.radius ** 2 || peak.height <= h) {
      continue;
    }

    const d = Math.sqrt(sq);
    const fraction = Math.min(1, (peak.radius - d) / (peak.radius - peak.top));
    const level = peak.height * fraction * (0.64 + 0.36 * fraction);
    if (level > h) {
      h = level;
      fade = Math.min(1, (peak.height - h) / 30);
    }
  }

  // Small folds in the foothills and a level river valley. Keep the crown flat.
  const roll =
    1.85 +
    1.25 * Math.sin(x / 34) * Math.cos(z / 29) +
    0.45 * Math.sin((x + z) / 13);

  return Math.min(
    edge * 0.45,
    bank * 0.46,
    h + roll * fade * Math.min(1, edge / 12),
  );
}

const level = naturalHeight(temple.x, temple.z);
export function vertexHeight(x: number, z: number) {
  const h = naturalHeight(x, z);
  const sq = (x - temple.x) ** 2 + (z - temple.z) ** 2;
  if (sq >= (temple.radius + temple.blend) ** 2) {
    return h;
  }

  const t = Math.max(0, (Math.sqrt(sq) - temple.radius) / temple.blend);

  return level + (h - level) * t * t * (3 - 2 * t);
}

// Split each cell on the same diagonal as the indexed ground mesh.
export function heightAt(x: number, z: number) {
  if (villageClearance(x, z) === 0) {
    return 0;
  }

  const a = Math.floor(x / spacing) * spacing;
  const b = Math.floor(z / spacing) * spacing;
  const u = (x - a) / spacing;
  const v = (z - b) / spacing;
  const h = vertexHeight(a + spacing, b) * u + vertexHeight(a, b + spacing) * v;
  if (u + v <= 1) {
    return h + vertexHeight(a, b) * (1 - u - v);
  }

  return (
    vertexHeight(a + spacing, b) * (1 - v) +
    vertexHeight(a, b + spacing) * (1 - u) +
    vertexHeight(a + spacing, b + spacing) * (u + v - 1)
  );
}

export function inRiver(x: number, z: number) {
  return (
    Math.abs(z) >= river.bankLength / 2 &&
    Math.abs(x - riverX(z)) < river.halfWidth + 0.35
  );
}

export function slopeAt(x: number, z: number) {
  return (
    Math.hypot(
      heightAt(x + 1, z) - heightAt(x - 1, z),
      heightAt(x, z + 1) - heightAt(x, z - 1),
    ) / 2
  );
}

export function terrainSpeed(p: Direction) {
  if (villageClearance(p.x, p.z) === 0) {
    return 1;
  }

  return 1 / Math.sqrt(1 + slopeAt(p.x, p.z) ** 2);
}
