import type { Point } from "./point.ts";

// A five-petal plum blossom, sampled at equal angles around the hoop.
export const stitches = 60;
export function stitch(index: number) {
  const a = (index * Math.PI * 2) / stitches;
  const r = 63 + 21 * Math.cos(5 * a);

  return { x: r * Math.sin(a), y: -r * Math.cos(a) };
}

export function sewing() {
  const thread: Point[] = [];
  let last: Point | undefined;
  let error = 0;

  function move(p: Point) {
    if (!last || thread.length === stitches) {
      return;
    }

    // Subdivide fast strokes so sparse touch events cannot skip a petal.
    const from = last;
    const steps = Math.max(
      1,
      Math.ceil(Math.hypot(p.x - from.x, p.y - from.y) / 3),
    );
    for (let i = 1; i <= steps && thread.length < stitches; i++) {
      const x = from.x + ((p.x - from.x) * i) / steps;
      const y = from.y + ((p.y - from.y) * i) / steps;
      const goal = stitch(thread.length + 1);
      const dx = x - goal.x;
      const dy = y - goal.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 22) {
        last = undefined;

        return;
      }

      const prev = stitch(thread.length);
      if (
        dist <= 10 &&
        (dist < 1 || dx * (goal.x - prev.x) + dy * (goal.y - prev.y) >= 0)
      ) {
        thread.push({ x, y });
        error += dist;
      }
    }

    last = p;
  }

  function cancel() {
    last = undefined;
  }

  return {
    thread,
    move,
    cancel,
    get needle() {
      return last;
    },

    get score() {
      return Math.max(0, 100 - Math.round((error * 10) / stitches));
    },

    down(p: Point) {
      const a = stitch(thread.length);
      if (Math.hypot(p.x - a.x, p.y - a.y) < 14) {
        last = p;
      }
    },

    up(p: Point) {
      move(p);
      cancel();
    },
  };
}
