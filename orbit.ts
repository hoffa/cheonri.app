import { referenceHeight, pixelsPerMetre, worldSize } from "./pixels.ts";
import { PerspectiveCamera } from "three";
import { heightAt, detailReach } from "./terrain.ts";
import type { Direction } from "./walk.ts";

const radians = Math.PI / 180;
export const opening = { yaw: 15 * radians, pitch: 39 * radians, scale: 1 };
export const limits = {
  low: 7 * radians,
  high: 76 * radians,
  close: 0.39,
  wide: 2.35,
};
export type TravelView = "route" | "drag" | undefined;
export type Orbit = typeof opening;
const clamp = (x: number, min: number, max: number) =>
  Math.max(min, Math.min(max, x));

function halfViewportHeight(aspect: number) {
  return worldSize(aspect).height / (2 * pixelsPerMetre);
}

// The input owns a requested orbit. A temporary focus never edits it.
export function orbitControls() {
  let target = { ...opening };
  let previous: Orbit | undefined;
  let quiet = 0;
  let held = 0;
  let bearing: number | undefined;
  let basis: number | undefined;
  const arc = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

  function release() {
    held = 0;
    bearing = undefined;
    basis = undefined;
  }

  function interrupt() {
    release();
    quiet = 3;
  }

  function zoom(factor: number) {
    interrupt();
    target.scale = clamp(target.scale * factor, limits.close, limits.wide);
  }

  return {
    get target() {
      return target;
    },
    release,
    zoom,
    drag(dx: number, dy: number, width: number, height: number) {
      interrupt();
      target.yaw -= (dx * Math.PI) / Math.min(width * 0.65, 440);
      target.pitch = clamp(
        target.pitch - (dy * 1.4) / Math.min(height * 0.72, 420),
        limits.low,
        limits.high,
      );
    },

    // The stick stays in its original world frame until release. Otherwise
    // following a sideways drag would make the walker turn in circles.
    steering(yaw: number, mode: TravelView) {
      if (mode !== "drag") {
        basis = undefined;
      }

      return basis ?? yaw;
    },

    follow(mode: TravelView, yaw: number, facing: number, dt: number) {
      quiet = Math.max(0, quiet - dt);
      if (!mode || previous || quiet > 0) {
        held = 0;
        bearing = undefined;

        return;
      }

      const heading = facing + Math.PI;
      if (
        bearing === undefined ||
        Math.abs(arc(heading - bearing)) > 12 * radians
      ) {
        bearing = heading;
        held = 0;
      }

      held += dt;
      if (held < 1.2) {
        return;
      }

      const gap = arc(heading - target.yaw);
      if (mode === "drag" && Math.abs(gap) > 100 * radians) {
        return;
      }
      if (mode === "drag") {
        basis ??= yaw;
      }

      const remaining = Math.max(0, Math.abs(gap) - 10 * radians);
      const speed = Math.min(20 * radians, remaining * 0.85);
      const next = target.yaw + Math.sign(gap) * speed * dt;
      // A thumb can keep steering relative to a slightly shifted frame.
      // A guided route has no held direction and can follow longer bends.
      target.yaw =
        basis === undefined
          ? next
          : clamp(next, basis - 25 * radians, basis + 25 * radians);
    },

    landscape(yaw: number) {
      interrupt();
      if (previous) {
        target = previous;
        previous = undefined;

        return false;
      }

      previous = target;
      target = { yaw, pitch: limits.low, scale: 0.66 };

      return true;
    },

    reset() {
      interrupt();
      target = { ...opening };
      previous = undefined;
    },
  };
}

function ease(from: number, to: number, dt: number) {
  const delta = to - from;

  return Math.abs(delta) < 0.0001 ? to : to - delta * Math.exp(-15 * dt);
}

export function followCamera() {
  const camera = new PerspectiveCamera(30, 1, 0.45, 5700);
  const current = { ...opening };
  let frame = 0;

  function advance(
    request: Orbit,
    dt: number,
    aspect: number,
    focus: "walk" | "talk" | "meal",
  ) {
    const half = halfViewportHeight(aspect);
    const meal = focus === "meal";
    const target =
      focus === "walk"
        ? request
        : {
            ...opening,
            yaw: meal ? 0.49 : request.yaw,
            scale: meal ? Math.max(1 / 1.82, 3.15 / (half * aspect)) : 1,
          };
    const offset = meal ? 0.11 : Number(focus === "talk") * 0.48;
    const delta = target.yaw - current.yaw;
    const turn = Math.atan2(Math.sin(delta), Math.cos(delta));
    current.yaw =
      Math.abs(turn) < 0.0001
        ? target.yaw
        : ease(target.yaw - turn, target.yaw, dt);
    current.pitch = ease(current.pitch, target.pitch, dt);
    current.scale = ease(current.scale, target.scale, dt);
    frame = ease(frame, offset, dt);

    return {
      yaw: current.yaw,
      moving:
        current.yaw !== target.yaw ||
        current.pitch !== target.pitch ||
        current.scale !== target.scale ||
        frame !== offset,
    };
  }

  function place(p: Direction, aspect: number) {
    // Broaden the lens near the horizon. Preserve the player's on-screen size
    // at a given zoom by solving for distance at the focus plane.
    const { yaw, pitch, scale } = current;
    const low = clamp(
      (opening.pitch - pitch) / (opening.pitch - limits.low),
      0,
      1,
    );
    const half = (referenceHeight * scale) / 2;
    const distance = half / Math.tan(((30 + 28 * low * low) * radians) / 2);
    const fov =
      (2 * Math.atan((halfViewportHeight(aspect) * scale) / distance)) /
      radians;
    const x = Math.sin(yaw);
    const z = Math.cos(yaw);
    const aim = 1.35 + low * Math.min(1, half * 0.2);
    const run = distance * Math.cos(pitch);
    let rise = distance * Math.sin(pitch);
    // Clear intervening ridgelines as well as the ground under the camera.
    const base = heightAt(p.x, p.z);
    const steps = Math.ceil(run / 2);
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const y = heightAt(p.x + x * run * t, p.z + z * run * t) - base;
      rise = Math.max(rise, (y + 0.85 - aim) / t);
    }

    camera.position.set(x * run, aim + rise, z * run);
    camera.lookAt(0, aim, 0);
    if (
      camera.aspect !== aspect ||
      camera.fov !== fov ||
      camera.view?.offsetY !== frame
    ) {
      camera.fov = fov;
      camera.setViewOffset(2 * aspect, 2, 0, frame, 2 * aspect, 2);
    }

    camera.updateMatrixWorld();
    // Allow for the outer corner of the view and for ground falling away.
    const angle = Math.atan2(rise, run);
    const tangent = Math.tan((fov * radians) / 2);
    const down = Math.sin(angle) - Math.cos(angle) * tangent;
    if (down <= 0) {
      return true;
    }

    const depth = (aim + rise + base) / down;
    const forward = depth * (Math.cos(angle) + Math.sin(angle) * tangent);

    return (
      Math.hypot(forward - run, depth * tangent * aspect) >= detailReach - 4
    );
  }

  return { camera, advance, place };
}
