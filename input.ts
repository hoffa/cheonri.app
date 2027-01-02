import { orbitControls, type TravelView } from "./orbit.ts";
import type { Direction } from "./walk";

const keys: Record<string, Direction> = {
  KeyW: { x: 0, z: -1 },
  KeyS: { x: 0, z: 1 },
  KeyA: { x: -1, z: 0 },
  KeyD: { x: 1, z: 0 },
  ArrowUp: { x: 0, z: -1 },
  ArrowDown: { x: 0, z: 1 },
  ArrowLeft: { x: -1, z: 0 },
  ArrowRight: { x: 1, z: 0 },
};

export function controls(canvas: HTMLCanvasElement, blocked: () => boolean) {
  const held = new Set<string>();
  const pointers = new Map<number, PointerEvent>();
  let origin: PointerEvent | undefined;
  const orbit = orbitControls();
  const drag = { x: 0, z: 0 };
  window.addEventListener("keydown", (e) => {
    if (blocked() || !keys[e.code] || e.ctrlKey || e.metaKey || e.altKey) {
      return;
    }

    e.preventDefault();
    held.add(e.code);
  });
  window.addEventListener("keyup", (e) => {
    held.delete(e.code);
  });

  function resetDrag() {
    orbit.release();
    drag.x = 0;
    drag.z = 0;

    const [only] = pointers.values();
    origin =
      pointers.size === 1 && only?.pointerType !== "mouse" ? only : undefined;
  }

  canvas.onpointerdown = (e) => {
    if (blocked() || e.button !== 0 || pointers.size >= 2) {
      return;
    }

    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, e);
    resetDrag();
  };

  canvas.addEventListener(
    "wheel",
    (e) => {
      if (blocked()) {
        return;
      }

      e.preventDefault();
      const units = [1, 16, canvas.clientHeight];
      orbit.zoom(Math.exp(e.deltaY * (units[e.deltaMode] ?? 1) * 0.0015));
    },
    { passive: false },
  );
  canvas.onpointermove = (e) => {
    const previous = pointers.get(e.pointerId);
    if (!previous) {
      return;
    }

    pointers.set(e.pointerId, e);
    if (!origin) {
      const count = pointers.size;
      if (count === 2) {
        for (const other of pointers.values()) {
          if (other.pointerId === e.pointerId) {
            continue;
          }

          const span = (point: PointerEvent) =>
            Math.max(
              12,
              Math.hypot(
                point.clientX - other.clientX,
                point.clientY - other.clientY,
              ),
            );
          orbit.zoom(span(previous) / span(e));
        }
      }

      orbit.drag(
        (e.clientX - previous.clientX) / count,
        (e.clientY - previous.clientY) / count,
        canvas.clientWidth,
        canvas.clientHeight,
      );

      return;
    }

    const x = e.clientX - origin.clientX;
    const z = e.clientY - origin.clientY;
    const scale = Math.hypot(x, z) < 5 ? 0 : 1 / 48;
    drag.x = x * scale;
    drag.z = z * scale;
  };

  function end(e: PointerEvent) {
    if (pointers.delete(e.pointerId)) {
      resetDrag();
    }
  }

  canvas.onpointerup = end;
  canvas.onpointercancel = end;
  canvas.onlostpointercapture = end;

  function clear() {
    held.clear();
    pointers.clear();
    resetDrag();
  }

  window.addEventListener("blur", clear);
  document.addEventListener("visibilitychange", clear);

  function read() {
    if (origin) {
      return drag;
    }

    let x = 0;
    let z = 0;
    for (const code of held) {
      const key = keys[code];
      if (!key) {
        continue;
      }

      x += key.x;
      z += key.z;
    }

    return { x: Math.sign(x), z: Math.sign(z) };
  }

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  return {
    read,
    travelView(guided: boolean): TravelView {
      if (reduced.matches) {
        return undefined;
      }
      if (origin && Math.hypot(drag.x, drag.z) >= 0.12) {
        return "drag";
      }
      if (guided && pointers.size === 0 && held.size === 0) {
        return "route";
      }

      return undefined;
    },
    clear,
    orbit,
  };
}
