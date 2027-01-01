import { passable } from "./landscape.ts";
import type { Direction } from "./walk";

// Measure the gap along the path so corners stay walkable.
export const followDistance = 2;

// Follow a short history of positions that the player actually reached.
// Sampling by distance bounds storage even with very slow touch drags.
export function companionTrail(origin: Direction = { x: 0, z: 0 }) {
  const follower = {
    x: origin.x - followDistance * Math.cos(0.27),
    z: origin.z + followDistance * Math.sin(0.27),
    facing: 0.41,
    distance: 0,
  };
  if (!passable(follower.x, follower.z)) {
    follower.x = origin.x;
    follower.z = origin.z;
  }

  let last = { x: origin.x, z: origin.z };
  const path: Direction[] = [last];
  let pending = Math.hypot(origin.x - follower.x, origin.z - follower.z);

  function follow(player: Direction, dt: number) {
    const step = Math.hypot(player.x - last.x, player.z - last.z);
    if (step >= 0.085) {
      last = { x: player.x, z: player.z };
      path.push(last);
      pending += step;
    }

    let travel = Math.min(4.6 * dt, Math.max(0, pending - followDistance));
    while (travel > 0.00001) {
      const target = path[0];
      if (!target) {
        break;
      }

      const dx = target.x - follower.x;
      const dz = target.z - follower.z;
      const length = Math.hypot(dx, dz);
      if (length <= travel) {
        path.shift();
      }
      if (length < 1e-8) {
        continue;
      }

      const move = Math.min(length, travel);
      follower.x += (dx * move) / length;
      follower.z += (dz * move) / length;
      follower.distance += move;
      follower.facing = Math.atan2(dx, dz);
      pending -= move;
      travel -= move;
    }
  }

  return { follower, follow };
}
