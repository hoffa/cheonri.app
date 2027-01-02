import { landscapeText } from "./locales/story/landscape.ts";
import {
  southPath,
  westPath,
  trailhead,
  places,
  summit,
} from "./content/landscape.ts";
import type { Direction } from "./walk.ts";

import { road } from "./crossings.ts";
import { network, polyline, distance } from "./paths.ts";
export const paths = [polyline(westPath), polyline(southPath)];
export const routes = network([
  ...paths,
  polyline([
    { x: road.west, z: road.z },
    { x: road.east, z: road.z },
  ]),
]);
export const nearestPath = routes.nearest;
export function placeName(p: Direction) {
  if (distance(p, summit) < 1) {
    return landscapeText.summit;
  }
  if (distance(p, summit) < 30) {
    return landscapeText.approach;
  }
  if (distance(p, trailhead) < 60) {
    return landscapeText.trail;
  }

  let best = 145;
  let name = landscapeText.wilderness;
  for (const place of places) {
    const d = distance(p, place);
    if (d < best) {
      best = d;
      name = place.name;
    }
  }

  return name;
}
