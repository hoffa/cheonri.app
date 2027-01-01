import { constrainTrail, onTrail, profile, trailhead } from "./mountain.ts";
import { road } from "./crossings.ts";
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
      (x < trailhead && !onTrail({ x, z }))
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

// A guided walk uses the same physics as manual input. Waypoints are on the
// road centreline, never inside a building or at an NPC's moving position.
export function roadWalk() {
  let target: number | undefined;
  function stop() {
    target = undefined;
  }
  return {
    get destination() {
      return target;
    },
    get active() {
      return target !== undefined;
    },
    start(x: number) {
      target = x;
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
        return walk(player, input, dt, yaw, obstacles, constrainTrail);
      }
      const dx = target - player.x;
      const dz =
        (player.x < trailhead ? profile(trailhead - player.x).z : road.z) -
        player.z;
      if (Math.abs(dx) < 0.2 && Math.abs(dz) < 0.2) {
        stop();
        return false;
      }
      const direction = {
        x: Math.max(-1, Math.min(1, dx * 2)),
        z: dz * 2,
      };
      const moved = walk(player, direction, dt, 0, obstacles, constrainTrail);
      if (!moved && dt > 0) {
        stop();
      }
      return moved;
    },
  };
}
