import type { Point } from "./point.ts";

export const arrows = 3;
export const targetRadius = 60;
export type Shot = Point & { wind: number; drop: number; draw: number };

// Coordinates at the target plane, with depth measured back toward the archer.
export function trajectory(shot: Shot, t: number) {
  const bend = t * (1 - t);

  return {
    x: -10 * (1 - t) + shot.x * t - shot.wind * bend,
    y: 14 * (1 - t) + shot.y * t - shot.drop * bend,
    z: (730 + shot.draw * 60) * (1 - t),
  };
}

export function archery() {
  const shots: Shot[] = [];
  let time = 0;
  let flight = 0;
  let start: Point | undefined;
  let draw = 0;
  let aim = { x: 0, y: 0 };
  const wind = () => Math.sin(time * 1.6 + 1) * 23;

  function sight(): Shot {
    const drop = 25 + 68 * (1 - draw) ** 2;
    const drift = wind();

    return {
      x: aim.x + drift + Math.sin(time * 3) * 6,
      y: aim.y + Math.cos(time * 2.3) * 10 + drop - 25,
      drop,
      wind: drift,
      draw,
    };
  }

  let arrow = sight();

  function move(p: Point) {
    if (start) {
      aim = { x: p.x - start.x, y: p.y - start.y };
    }
  }

  function cancel() {
    start = undefined;
    draw = 0;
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

    get draw() {
      return draw;
    },

    get drawing() {
      return Boolean(start);
    },

    get score() {
      return shots.reduce(
        (sum, p) =>
          sum +
          Math.max(
            0,
            10 - Math.floor((Math.hypot(p.x, p.y) * 10) / targetRadius),
          ),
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
        cancel();
      }
    },
    cancel,
    tick(dt: number) {
      time += dt;
      if (start) {
        draw = Math.min(1, draw + dt / 0.55);
      }
      if (flight > 0) {
        flight = Math.max(0, flight - dt / (0.45 - 0.14 * arrow.draw));
        if (!flight) {
          shots.push(arrow);
        }
      }
    },
  };
}
