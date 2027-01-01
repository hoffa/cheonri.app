import { constrainTerrain } from "./landscape.ts";
import { terrainSpeed } from "./terrain.ts";
import type { Bounds } from "./layout";
export type Direction = { x: number; z: number };

export const walkerRadius = 0.5;
export const walkingSpeed = 3.5;
export function createWalker() {
  return { x: 0, z: 0, facing: 0, distance: 0 };
}

// One world unit is roughly a metre. Preserve gentle drags and cap diagonals.
export function walk(
  player: ReturnType<typeof createWalker>,
  direction: Direction,
  seconds: number,
  yaw = 0,
  obstacles: readonly Bounds[] = [],
) {
  // Rotate screen axes into the same ground plane used by the camera.
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  const x = direction.x * c + direction.z * s;
  const z = direction.z * c - direction.x * s;
  const length = Math.hypot(x, z);
  if (!length) {
    return false;
  }

  const scale =
    (walkingSpeed * seconds * terrainSpeed(player)) / Math.max(1, length);
  const startX = player.x;
  const startZ = player.z;
  // Resolve axes separately so diagonal movement slides along a wall.
  const radius = walkerRadius;
  player.x += x * scale;
  for (const b of obstacles) {
    if (
      player.z <= b.z - (b.halfZ + radius) ||
      player.z >= b.z + (b.halfZ + radius)
    ) {
      continue;
    }

    const edge = b.halfX + radius;
    if (startX <= b.x - edge) {
      player.x = Math.min(player.x, b.x - edge);
    }
    if (startX >= b.x + edge) {
      player.x = Math.max(player.x, b.x + edge);
    }
  }

  player.z += z * scale;
  for (const b of obstacles) {
    if (
      player.x <= b.x - (b.halfX + radius) ||
      player.x >= b.x + (b.halfX + radius)
    ) {
      continue;
    }

    const edge = b.halfZ + radius;
    if (startZ <= b.z - edge) {
      player.z = Math.min(player.z, b.z - edge);
    }
    if (startZ >= b.z + edge) {
      player.z = Math.max(player.z, b.z + edge);
    }
  }

  constrainTerrain(player, startX, startZ);
  const traveled = Math.hypot(player.x - startX, player.z - startZ);
  player.distance += traveled;
  player.facing = Math.atan2(x, z);

  return traveled > 1e-9;
}
