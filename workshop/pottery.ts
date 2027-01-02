import {
  sections,
  wheelScale,
  stages,
  clayOffset,
  radius,
  collapseLimit,
  type wheel,
  quality,
} from "../simulation/pottery";
import { words } from "../locales/story/kiln";
import { workshopText as labels } from "../locales/story/workshop";
import type { Language } from "../locales";
import { formats } from "../locales/format";
import { oval, stroke, wood, hills, gold, cream, type Activity } from "./paint";

export type Lesson = {
  readonly session:
    Pick<ReturnType<typeof wheel>, "stage" | "marks"> | undefined;
  press(offset: number): void;
};
export function pottery(lang: Language, host: Lesson, help?: string): Activity {
  let offset: number | undefined;
  let time = 0;
  const stage = () => host.session?.stage ?? 0;
  const current = () => sections[stage()] ?? sections[0];
  const danger = () =>
    help === undefined && Math.abs(offset ?? 0) > collapseLimit;

  function move(p: { x: number }) {
    if (offset !== undefined) {
      offset = clayOffset(current(), p.x);
    }
  }

  return {
    heading() {
      return (
        words[stages[stage()] ?? "rim"][lang] +
        "  ·  " +
        formats[lang].progress(
          Math.min(stage() + 1, stages.length),
          stages.length,
        )
      );
    },

    hint() {
      return danger() ? labels.danger[lang] : (help ?? words.lesson[lang]);
    },

    result() {
      return undefined;
    },

    down(p) {
      if (Math.abs(p.y - current().y) < 30 && Math.abs(p.x) < 137) {
        offset = clayOffset(current(), p.x);
      }
    },
    move,
    up(p) {
      move(p);
      if (offset !== undefined) {
        host.press(offset);
        offset = undefined;
      }
    },

    cancel() {
      offset = undefined;
    },

    tick(dt) {
      time += dt * 2;
    },

    backdrop(c) {
      hills(c);
      wood(c, 20);
      oval(c, "#5c352e", 0, 83, 126, 29);
      oval(c, "#452f29", 0, 76, 121, 28);
      oval(c, "#dfa668", 0, 68, 121, 28);
      oval(c, "#b77548", 0, 68, 117, 25);
    },

    paint(c) {
      for (let i = 0; i < 10; i++) {
        const a = time + (i * Math.PI) / 5;
        oval(c, "#754431", 111 * Math.cos(a), 68 + 22 * Math.sin(a), 3, 1.5);
      }

      oval(c, "#85472f", 0, 68, 74, 16);
      const widths = sections.map(
        (s, i) =>
          wheelScale *
          radius(
            s,
            host.session?.marks[i] ?? (i === stage() ? (offset ?? -65) : -65),
          ),
      );
      const [a = 0, b = 0, d = 0] = widths;
      oval(c, "#71392a", 0, 64, a, 9);
      c.fillStyle = "#ab5136";
      c.fillRect(-a, 49, 2 * a, 16);
      for (let i = 0; i < 108; i++) {
        const t = i / 108;
        // Interpolate across the shoulder, then tuck in to the foot.
        const r =
          (1 - t) ** 2 * d +
          2 * t * (1 - t) * (2 * b - (a + d) / 2) +
          t * t * a;
        const y = i - 58;
        const shade = i % 9 === 0;
        stroke(c, shade ? "#924733" : "#a55439", 2, -r, y, r, y);
        stroke(c, shade ? "#bc633f" : "#d4764b", 2, -r * 0.96, y, r * 0.64, y);
        stroke(c, shade ? "#de8150" : "#ee9862", 2, -r * 0.79, y, -r * 0.34, y);
      }

      oval(c, "#ffb67a", 0, -58, d, 16);
      oval(c, "#85412f", 0, -58, d - 6, 12);
      oval(c, "#ad5939", 3, -56, d - 14, 9);
      if (host.session && stage() < stages.length) {
        const s = current();
        const y = s.y;
        const r = widths[stage()] ?? 0;
        for (const side of [-1, 1]) {
          const x = side * s.radius * wheelScale;
          stroke(c, "#66392d", 2, side * r, y, x, y);
          oval(c, "#164f45", x, y, 9);
          oval(c, "#79e8c4", x, y, 7);
          oval(c, "#235951", x, y, 4);
          oval(c, danger() ? "#ff4429" : gold, side * r, y, 4);
          oval(c, cream, side * r, y, 2);
        }
      }
    },
  };
}

export function practiceWheel(
  lang: Language,
  game: ReturnType<typeof wheel>,
): Activity {
  const activity = pottery(lang, {
    get session() {
      return game;
    },

    press(n) {
      game.press(n);
    },
  });

  return {
    ...activity,
    result() {
      if (game.failed) {
        return labels.collapsed[lang];
      }

      return game.result
        ? formats[lang].progress(quality(game.result), 100)
        : undefined;
    },
  };
}
