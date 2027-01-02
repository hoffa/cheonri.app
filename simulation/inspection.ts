import { landmarks } from "../content/history.ts";
import type { Direction } from "../walk.ts";

// Measure to the nearest edge so wide objects can be read from either end.
export function nearbyLandmark(player: Direction) {
  let distance = 1.7;
  let nearest: (typeof landmarks)[number] | undefined;
  for (const landmark of landmarks) {
    const { x, z, halfX, halfZ } = landmark.bounds;
    const dx = Math.max(0, Math.abs(player.x - x) - halfX);
    const dz = Math.max(0, Math.abs(player.z - z) - halfZ);
    const gap = Math.hypot(dx, dz);
    if (gap < distance) {
      nearest = landmark;
      distance = gap;
    }
  }

  return nearest;
}
