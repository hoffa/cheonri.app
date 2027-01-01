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
    return { en: "Summit", ko: "정상" };
  }
  if (distance(p, summit) < 30) {
    return { en: "Summit approach", ko: "정상길" };
  }
  if (distance(p, trailhead) < 60) {
    return { en: "Mountain trail", ko: "등산로" };
  }

  let best = 145;
  let name = { en: "Wilderness", ko: "산야" };
  for (const place of places) {
    const d = distance(p, place);
    if (d < best) {
      best = d;
      name = place;
    }
  }

  return name;
}
