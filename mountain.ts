import { routeProfile } from "./route-profile.ts";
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
  { end: 432, height: 132, bend: -9 },
  { end: 480, height: 153, bend: 8 },
  { end: 512, height: 156, bend: -6 },
  { end: 560, height: 178, bend: 9 },
  { end: 608, height: 201, bend: -7 },
  { end: 656, height: 220, bend: 8 },
  { end: 704, height: 224, bend: -8 },
  { end: 752, height: 246, bend: 9 },
  { end: 800, height: 268, bend: -7 },
  { end: 848, height: 291, bend: 9 },
  { end: 880, height: 306, bend: -5 },
  { end: 896, height: 306, bend: 0 },
];
const route = routeProfile(legs);
export const summit = trailhead - route.length;
export const profile = route.sample;
export const halfTrail = 1.35;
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
