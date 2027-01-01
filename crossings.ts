import { pavilions } from "./buildings.ts";
import { deckHeight } from "./pavilion.ts";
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
