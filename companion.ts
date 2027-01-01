import { passable } from "./landscape.ts";
import type { Bounds } from "./buildings.ts";
import type { Direction } from "./walk";

// Measure the gap along the path so corners stay walkable.
export const followDistance = 2;

// Restoring a position gives us no trail yet. Pick a clear line from
// the walker so a companion cannot start across a railing or wall.
function startingSpot(origin: Direction, walls: readonly Bounds[]) {
  let best = 0;
  let spot = origin;
  for (let i = 0; i < 8; i++) {
    const angle = 0.27 + (i * Math.PI) / 4;
    const dx = -Math.cos(angle);
    const dz = Math.sin(angle);
    for (let step = 1; step <= 20; step++) {
      const distance = (step * followDistance) / 20;
      const x = origin.x + distance * dx;
      const z = origin.z + distance * dz;
      if (
        walls.some(
          (b) =>
            Math.abs(b.x - x) < b.halfX + 0.32 &&
            Math.abs(b.z - z) < b.halfZ + 0.32,
        ) ||
        !passable(x, z)
      ) {
        break;
      }
      if (distance > best) {
        best = distance;
        spot = { x, z };
      }
    }

    if (best === followDistance) {
      break;
    }
  }

  return spot;
}

// Follow a short history of positions that the player actually reached.
// Sampling by distance bounds storage even with very slow touch drags.
export function companionTrail(
  origin: Direction = { x: 0, z: 0 },
  walls: readonly Bounds[] = [],
) {
  const { x, z } = startingSpot(origin, walls);
  const follower = { x, z, facing: 0.41, distance: 0 };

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
