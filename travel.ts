import { passable } from "./landscape.ts";
import { routes } from "./trails.ts";
import { distance } from "./paths.ts";
import { createWalker, walkerRadius, walk, type Direction } from "./walk.ts";
import type { Bounds } from "./layout.ts";

export function restorePosition(
  raw: string | null,
  obstacles: readonly Bounds[],
) {
  const player = createWalker();
  if (raw === null) {
    return player;
  }

  try {
    const point: unknown = JSON.parse(raw);
    if (
      point === null ||
      typeof point !== "object" ||
      !("x" in point) ||
      !("z" in point) ||
      !("facing" in point)
    ) {
      return player;
    }

    const { x, z, facing } = point;
    if (
      typeof x !== "number" ||
      typeof z !== "number" ||
      typeof facing !== "number" ||
      !Number.isFinite(facing) ||
      Math.abs(x) > 100000 ||
      Math.abs(z) > 100000 ||
      !passable(x, z)
    ) {
      return player;
    }
    if (
      obstacles.some(
        (b) =>
          Math.abs(x - b.x) < b.halfX + walkerRadius - 1e-7 &&
          Math.abs(z - b.z) < b.halfZ + walkerRadius - 1e-7,
      )
    ) {
      return player;
    }

    return { ...player, x, z, facing };
  } catch {
    return player;
  }
}

// Guidance follows the closest trail in either direction. Ordinary input
// always goes through the same walker, including away from either trail.
export function roadWalk() {
  let target: Direction | undefined;
  let stops: Direction[] | undefined;
  let index = 0;

  function stop() {
    target = undefined;
    stops = undefined;
  }

  return {
    get active() {
      return target !== undefined;
    },

    get destination() {
      return target;
    },

    start(goal: Direction) {
      target = goal;
      stops = undefined;
      index = 0;
    },
    stop,
    step(
      player: ReturnType<typeof createWalker>,
      input: Direction,
      dt: number,
      yaw: number,
      obstacles: readonly Bounds[],
    ) {
      if (input.x !== 0 || input.z !== 0) {
        stop();
      }
      if (target === undefined) {
        return walk(player, input, dt, yaw, obstacles);
      }

      stops ??= routes.towards(target)(routes.nearest(player)).waypoints();
      let next = stops[index];
      while (next && distance(player, next) < 0.2) {
        next = stops[++index];
      }

      if (!next) {
        stop();

        return false;
      }

      const moved = walk(
        player,
        { x: (next.x - player.x) * 2, z: (next.z - player.z) * 2 },
        dt,
        0,
        obstacles,
      );
      if (!moved && dt > 0) {
        stop();
      }

      return moved;
    },
  };
}
