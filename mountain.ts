import type { Direction } from "./walk.ts";

// Each leg ends at a given westward distance and height above the village.
// A sinusoidal bend returns to the centre at each end of the leg.
export const trailhead = -46;
export const legs = [
  { end: 48, height: 10, bend: 4 },
  { end: 96, height: 27, bend: -8 },
  { end: 144, height: 41, bend: 9 },
  { end: 176, height: 45, bend: -5 },
  { end: 224, height: 62, bend: 8 },
  { end: 272, height: 80, bend: -8 },
  { end: 304, height: 84, bend: 4 },
  { end: 352, height: 102, bend: -7 },
  { end: 384, height: 112, bend: 5 },
  { end: 400, height: 112, bend: 0 },
];
export const summit = trailhead - (legs.at(-1)?.end ?? 0);
export const halfTrail = 1.35;
export function profile(distance: number) {
  let start = 0;
  let height = 0;
  for (const leg of legs) {
    if (distance <= leg.end) {
      const t = Math.max(0, (distance - start) / (leg.end - start));
      return {
        z: leg.bend * Math.sin(Math.PI * t),
        y: height + t * (leg.height - height),
      };
    }
    start = leg.end;
    height = leg.height;
  }
  return { z: 0, y: height };
}
export function onTrail(point: Direction) {
  return (
    point.x <= trailhead &&
    point.x >= summit &&
    Math.abs(point.z - profile(trailhead - point.x).z) <= halfTrail + 1e-7
  );
}

// The west edge of the village leads onto a narrow ridge. Slide along
// the shoulders when steering into a bend, without jumping from the fields.
export function constrainTrail(
  point: Direction,
  previousX: number,
  previousZ: number,
) {
  if (point.x >= trailhead) {
    return;
  }
  if (previousX >= trailhead && Math.abs(previousZ) > halfTrail) {
    point.x = trailhead;
    return;
  }
  point.x = Math.max(summit, point.x);
  const center = profile(trailhead - point.x).z;
  point.z = Math.min(center + halfTrail, Math.max(center - halfTrail, point.z));
}

export const patchLength = 16;
export function nearbyPatches(x: number) {
  const index = Math.floor((trailhead - x) / patchLength);
  if (index < -2) {
    return [];
  }
  const result: number[] = [];
  for (
    let i = Math.max(0, index - 3);
    i <= index + 3 && i * patchLength < trailhead - summit;
    i++
  ) {
    result.push(i);
  }
  return result;
}
