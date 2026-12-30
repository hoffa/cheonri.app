import type { Direction } from "./walk";

// Measure the gap along the path so corners stay walkable.
export const followDistance = 2;

// Follow a short history of positions that the player actually reached.
// Sampling by distance bounds storage even with very slow touch drags.
export function puppyTrail() {
  const dog = {
    x: -followDistance * Math.cos(0.27),
    z: followDistance * Math.sin(0.27),
    facing: 0.41,
    distance: 0,
  };
  let last = { x: 0, z: 0 };
  const path: Direction[] = [last];
  let pending = followDistance;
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
      const dx = target.x - dog.x;
      const dz = target.z - dog.z;
      const length = Math.hypot(dx, dz);
      if (length <= travel) {
        path.shift();
      }
      if (length < 1e-8) {
        continue;
      }
      const move = Math.min(length, travel);
      dog.x += (dx * move) / length;
      dog.z += (dz * move) / length;
      dog.distance += move;
      dog.facing = Math.atan2(dx, dz);
      pending -= move;
      travel -= move;
    }
  }
  return { dog, follow };
}
