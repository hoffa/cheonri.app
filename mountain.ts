import { westRange } from "./content/west-range.ts";
import { routeProfile } from "./route-profile.ts";
import type { Direction } from "./walk.ts";

// Each leg ends at a given westward distance and height above the village.
// A sinusoidal bend returns to the centre at each end of the leg.
export const trailhead = -46;
let length = 0;
export const legs = westRange.flatMap((region) =>
  region.legs.map(({ height, bend }) => {
    length += region.run;
    return { end: length, height, bend, region };
  }),
);
const route = routeProfile(legs);
export const summit = trailhead - route.length;
export const profile = route.sample;
export function regionAt(distance: number) {
  return route.at(distance)?.region ?? westRange[0];
}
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
