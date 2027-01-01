import { pavilions } from "./buildings.ts";
import { deckHeight, deck, stairs, pavilionStep } from "./pavilion.ts";
import { river, trailhead } from "./content/landscape.ts";
import { heightAt } from "./terrain.ts";
import type { Bounds } from "./layout.ts";
import type { Direction } from "./walk.ts";

// Painted lane, navigation and texture coverage share these limits.
export const road = {
  west: trailhead.x,
  east: 132,
  z: 0,
  width: 3.1,
  approach: 2.2,
  clearings: [-27.5, 29, 62, 130],
};

export function roadTiles(size: number) {
  const first = Math.round(road.west / size);
  const last = Math.round(road.east / size);

  return Array.from({ length: last - first + 1 }, (_, i) => (first + i) * size);
}

export function onRoad(p: Direction) {
  return (
    p.x >= road.west - road.width / 2 &&
    p.x <= road.east + road.width / 2 &&
    Math.abs(p.z - road.z) <= road.approach
  );
}

// Local X runs up the steps, across the deck and down the other side.
export type Crossing = Direction & {
  span: number;
  width: number;
  steps: number;
  tread: number;
  rise: number;
  bankLength: number;
};
export const pineBridge: Crossing = {
  x: river.x,
  z: road.z,
  span: river.halfWidth * 2,
  width: 4.4,
  steps: 8,
  tread: 0.5,
  rise: 0.18,
  bankLength: river.bankLength,
};
export const crossings = [pineBridge];

export function halfRun(c: Crossing) {
  return c.span / 2 + c.steps * c.tread;
}

export function bridgeStep(c: Crossing, i: number) {
  return { x: halfRun(c) - (i + 0.5) * c.tread, y: (i + 0.5) * c.rise };
}

export function barriers(c: Crossing): Bounds[] {
  const bounds: Bounds[] = [];
  for (const sign of [-1, 1]) {
    const length = (c.bankLength - c.width) / 2;
    bounds.push({
      x: c.x,
      z: c.z + (sign * (c.width + length)) / 2,
      halfX: c.span / 2,
      halfZ: length / 2,
    });
    bounds.push({
      x: c.x,
      z: c.z + (sign * c.width) / 2,
      halfX: halfRun(c),
      halfZ: 0.1,
    });
  }

  return bounds;
}

// Follow the slope through tread centres to avoid snapping the camera up each step.
export function elevation(point: Direction) {
  for (const c of crossings) {
    const run = halfRun(c) - Math.abs(point.x - c.x);
    if (run > 0 && Math.abs(point.z - c.z) <= c.width / 2) {
      return Math.min(c.steps, run / c.tread) * c.rise;
    }
  }

  for (const site of pavilions) {
    const height = deckHeight(site, point);
    if (height !== undefined) {
      return height;
    }
  }

  return heightAt(point.x, point.z);
}

// Horizontal tops receive shadows and light at their visible heights.
// Walking uses the interpolated ramp between these same tread centres.
export const raisedSurfaces = [
  ...crossings.flatMap((c) => {
    const halfZ = c.width / 2;
    const parts = [
      { x: c.x, z: c.z, halfX: c.span / 2, halfZ, y: c.steps * c.rise },
    ];
    for (let i = 0; i < c.steps; i++) {
      const step = bridgeStep(c, i);
      for (const side of [-1, 1]) {
        parts.push({
          x: c.x + side * step.x,
          z: c.z,
          halfX: c.tread / 2,
          halfZ,
          y: step.y,
        });
      }
    }

    return parts;
  }),
  ...pavilions.flatMap((site) => {
    const parts = [
      { x: site.x, z: site.z, halfX: site.halfX, halfZ: site.halfZ, y: deck },
    ];
    for (let i = 0; i < stairs.count; i++) {
      const { z: offset, y } = pavilionStep(i);
      parts.push({
        x: site.x + site.frontX * offset,
        z: site.z + site.frontZ * offset,
        halfX: (site.frontX ? stairs.tread : stairs.width) / 2,
        halfZ: (site.frontZ ? stairs.tread : stairs.width) / 2,
        y,
      });
    }

    return parts;
  }),
];
