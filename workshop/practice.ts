import { archery, arrows } from "../simulation/archery";
import { sewing, stitch, stitches } from "../simulation/sewing";
import { wheel } from "../simulation/pottery";
import { practiceWheel } from "./pottery";
import { workshopText as labels } from "../locales/story/workshop";
import type { Language } from "../locales";
import { formats } from "../locales/format";
import {
  oval,
  stroke,
  wood,
  hills,
  gold,
  cream,
  ink,
  type Activity,
} from "./paint";

function range(lang: Language): Activity {
  const game = archery();
  const score = () => formats[lang].progress(game.score, 10 * arrows);

  return {
    ...game,
    heading() {
      return (
        labels.archery[lang] +
        "  ·  " +
        formats[lang].progress(game.shots.length, arrows)
      );
    },

    hint() {
      return labels.aim[lang];
    },

    result() {
      return game.shots.length === arrows ? score() : undefined;
    },

    backdrop(c) {
      hills(c);
      c.fillStyle = "#88a05c";
      c.fillRect(-800, 34, 1600, 800);
      for (let i = 0; i < 90; i++) {
        const x = Math.sin(i * 1.9) * 260;
        const y = 39 + i * 1.9;
        stroke(
          c,
          i % 3 ? "#667f46" : "#c0b865",
          2,
          x,
          y,
          x + 3,
          y - 3,
          x + 3,
          y,
          x + 7,
          y - 2,
        );
      }

      oval(c, "#557241", 0, 82, 86, 11);
      for (const side of [-1, 1]) {
        stroke(c, "#603e2c", 9, side * 37, 10, side * 57, 83);
        stroke(c, "#ad6b3b", 3, side * 36, 10, side * 56, 82);
      }

      oval(c, "#593e33", 0, 3, 68);
      oval(c, "#d5a55c", 0, 0, 67);
      for (const [i, color] of [
        cream,
        "#ccac70",
        cream,
        "#34536a",
        cream,
        "#b94734",
        gold,
      ].entries()) {
        oval(c, color, 0, 0, 60 - i * 9);
      }
    },

    paint(c) {
      const flag = game.wind();
      stroke(c, ink, 3, -83, 80, -83, -74);
      stroke(c, "#bb4431", 8, -83, -69, -83 + flag, -66, -83 + flag * 1.8, -62);
      for (const p of game.shots) {
        oval(c, ink, p.x, p.y, 3);
        stroke(c, "#503020", 2, p.x, p.y, p.x + 11, p.y + 15);
        stroke(c, cream, 4, p.x + 9, p.y + 12, p.x + 13, p.y + 17);
      }

      if (game.flight) {
        const x = game.arrow.x * (1 - game.flight);
        const y = game.arrow.y * (1 - game.flight) + game.flight ** 2 * 119;
        stroke(c, ink, 4, x, y, x, y + 40);
        stroke(c, gold, 2, x, y, x, y + 40);
      } else if (game.drawing) {
        const { x, y } = game.sight();
        // A drawn bow in the foreground keeps the sight clear of the thumb.
        for (const side of [-1, 1]) {
          stroke(
            c,
            ink,
            8,
            0,
            84,
            side * 47,
            89,
            side * 81,
            105,
            side * 96,
            99,
          );
          stroke(
            c,
            "#b0713d",
            5,
            0,
            84,
            side * 47,
            89,
            side * 81,
            105,
            side * 96,
            99,
          );
          stroke(c, cream, 1, side * 96, 99, 0, 122);
        }

        stroke(c, ink, 5, 0, 117, x * 0.12, 72);
        stroke(c, gold, 2, 0, 117, x * 0.12, 72);
        for (const side of [-1, 1]) {
          stroke(c, ink, 4, x + side * 4, y, x + side * 13, y);
          stroke(c, cream, 2, x + side * 4, y, x + side * 13, y);
          stroke(c, ink, 4, x, y + side * 4, x, y + side * 13);
          stroke(c, cream, 2, x, y + side * 4, x, y + side * 13);
        }

        oval(c, ink, x, y, 2);
      }

      for (let i = game.shots.length; !game.drawing && i < arrows; i++) {
        const x = -13 + i * 13;
        stroke(c, ink, 4, x, 95, x, 114);
        stroke(c, cream, 2, x, 95, x, 114);
        stroke(c, "#b43d33", 4, x, 108, x, 115);
      }
    },
  };
}

function embroidery(lang: Language): Activity {
  const game = sewing();

  return {
    ...game,
    heading() {
      return (
        labels.sewing[lang] +
        "  ·  " +
        formats[lang].progress(game.thread.length, stitches)
      );
    },

    hint() {
      return labels.trace[lang];
    },

    result() {
      return game.thread.length === stitches
        ? formats[lang].progress(game.score, 100)
        : undefined;
    },

    backdrop(c) {
      wood(c, -800);
      oval(c, "#55332e", 0, 6, 115);
      oval(c, "#d4985d", 0, 0, 114);
      oval(c, "#ffd797", 0, 0, 110);
      oval(c, "#293e54", 0, 0, 106);
      oval(c, "#39526a", 0, 2, 103);
      for (let i = -100; i <= 100; i += 4) {
        const w = Math.sqrt(103 ** 2 - i * i);
        stroke(c, "#405a70", 1, -w, i, w, i);
        stroke(c, "#334f65", 1, i, -w, i, w);
      }

      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5;
        const x = Math.sin(a) * 19;
        const y = Math.cos(a) * 19;
        stroke(c, "#f5b866", 1, 0, 0, x, y);
        oval(c, gold, x, y, 2);
      }

      oval(c, "#e98564", 0, 0, 7);
      for (let i = 0; i < stitches; i++) {
        const a = stitch(i);
        const b = stitch(i + 1);
        stroke(c, "#b1bec1", 1, a.x, a.y, (a.x + b.x) / 2, (a.y + b.y) / 2);
      }
    },

    paint(c) {
      let prev = stitch(0);
      for (const p of game.thread) {
        stroke(c, "#b6504c", 6, prev.x, prev.y, p.x, p.y);
        stroke(c, "#ffaf92", 4, prev.x, prev.y, p.x, p.y);
        stroke(c, cream, 1, prev.x, prev.y - 1, p.x, p.y - 1);
        prev = p;
      }

      if (game.thread.length < stitches) {
        const p = stitch(game.thread.length);
        const next = stitch(game.thread.length + 2);
        stroke(c, gold, 2, p.x, p.y, next.x, next.y);
        oval(c, gold, p.x, p.y, 6);
        oval(c, cream, p.x, p.y, 3);
        const tip = game.needle ?? p;
        stroke(c, cream, 2, tip.x, tip.y, tip.x + 20, tip.y - 24);
        stroke(
          c,
          "#fa876b",
          2,
          tip.x + 18,
          tip.y - 22,
          tip.x + 26,
          tip.y - 11,
          tip.x + 44,
          tip.y - 17,
        );
      }
    },
  };
}

export const practice = {
  archery: range,
  sewing: embroidery,
  pottery: (lang: Language) => practiceWheel(lang, wheel()),
};
