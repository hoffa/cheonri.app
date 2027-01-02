import type { Point } from "./point.ts";
export const arrows = 3;
export function archery() {
  const shots: Point[] = [];
  let time = 0;
  let flight = 0;
  let start: Point | undefined;
  let aim = { x: 0, y: 0 };
  let arrow = { x: 0, y: 0 };
  const wind = () => Math.sin(time * 1.6 + 1) * 26;

  function sight() {
    return {
      x: aim.x + wind() + Math.sin(time * 3) * 6,
      y: aim.y + Math.cos(time * 2.3) * 15,
    };
  }

  function move(p: Point) {
    if (start) {
      aim = { x: p.x - start.x, y: p.y - start.y };
    }
  }

  return {
    shots,
    sight,
    wind,
    get flight() {
      return flight;
    },

    get arrow() {
      return arrow;
    },

    get drawing() {
      return Boolean(start);
    },

    get score() {
      return shots.reduce(
        (sum, p) =>
          sum + Math.max(0, 10 - Math.floor(Math.hypot(p.x, p.y) / 6)),
        0,
      );
    },

    down(p: Point) {
      if (!flight && shots.length < arrows) {
        start = p;
        aim = { x: 0, y: 0 };
      }
    },
    move,
    up(p: Point) {
      if (start) {
        move(p);
        arrow = sight();
        flight = 1;
        start = undefined;
      }
    },

    cancel() {
      start = undefined;
    },

    tick(dt: number) {
      time += dt;
      if (flight > 0) {
        flight = Math.max(0, flight - dt / 0.4);
        if (!flight) {
          shots.push(arrow);
        }
      }
    },
  };
}
