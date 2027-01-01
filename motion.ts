import { Sphere, type Frustum } from "three";
import type { Direction } from "./walk.ts";

// The courtyard frustum is already in village coordinates. Test the whole
// walker so a villager entering at the edge of the frame moves smoothly too.
export function visibleMotion(frustum: Frustum) {
  const bounds = new Sphere(undefined, 1.35);

  return (pose: Direction, moving: boolean) => {
    if (!moving) {
      return false;
    }

    bounds.center.set(pose.x, 1, pose.z);

    return frustum.intersectsSphere(bounds);
  };
}

// Follow the shortest arc even when a target direction crosses ±π.
export function turn(from: number, to: number, seconds: number) {
  const delta = to - from;
  const arc = Math.atan2(Math.sin(delta), Math.cos(delta));

  return from + Math.sign(arc) * Math.min(Math.abs(arc), seconds * 8);
}
