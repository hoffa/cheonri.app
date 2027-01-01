import { catalogKeys } from "./keys.ts";
// One drawing in millimetres, seen from the front. The same layers make
// the wardrobe miniature and the three-dimensional pendant on the sash.
type Detail = {
  tone: number;
  x: number;
  y: number;
  z: number;
  rx: number;
  ry: number;
  angle: number;
};

function bead(
  tone: number,
  x: number,
  y: number,
  z: number,
  rx: number,
  ry = rx,
  angle = 0,
): Detail {
  return { tone, x, y, z, rx, ry, angle };
}

const gold = 0xffbe43;
const pearl = 0xfff2ca;
const jade = 0x12bba5;
const cinnabar = 0xce263b;
const indigo = 0x304080;
const orchid = 0x9d62da;

function knot(thread: number, center: number) {
  return [
    bead(thread, 0, 52, 0, 13, 72),
    bead(thread, -21, 81, 6, 22, 38, -0.73),
    bead(thread, 21, 81, 6, 22, 38, 0.73),
    bead(center, 0, 85, 24, 18),
  ];
}

function silk(tone: number, x: number, length: number, angle = 0) {
  return bead(tone, x, 310 + length / 2, 4, 32, length / 2, angle);
}

function fringe(left: number, middle: number, right: number, clasp: number) {
  return [
    silk(left, -52, 204, -0.26),
    silk(right, 52, 204, 0.26),
    silk(middle, 0, 251),
    bead(clasp, 0, 300, 14, 47, 36),
  ];
}

const pieces = {
  jade: [
    ...knot(cinnabar, gold),
    bead(gold, 0, 189, 0, 87, 98),
    bead(jade, 0, 189, 22, 71, 82),
    bead(0x07615e, 0, 189, 41, 36, 45),
    bead(pearl, 0, 189, 54, 20, 26),
    ...fringe(0x10887f, gold, jade, cinnabar),
  ],
  plum: [
    ...knot(0x761737, pearl),
    ...Array.from({ length: 5 }, (_, i) => {
      const a = (i * Math.PI * 2) / 5;

      return bead(
        i % 2 ? 0xff8593 : 0xe83d60,
        62 * Math.sin(a),
        190 - 62 * Math.cos(a),
        6,
        47,
        53,
        a,
      );
    }),
    bead(gold, 0, 190, 36, 43),
    bead(pearl, 0, 190, 56, 23),
    ...fringe(0xeb476c, 0xffb3a8, cinnabar, gold),
  ],
  butterfly: [
    ...knot(indigo, gold),
    ...[-1, 1].flatMap((s) => [
      bead(orchid, s * 68, 163, 0, 51, 78, s * 0.78),
      bead(0x76d4fa, s * 54, 235, 5, 42, 55, -s * 0.67),
      bead(pearl, s * 77, 148, 36, 19),
    ]),
    bead(gold, 0, 192, 31, 26, 86),
    ...fringe(indigo, orchid, 0x64bfff, gold),
  ],
  gourd: [
    ...knot(0x116e62, gold),
    bead(0xd97825, 0, 157, 2, 55, 56),
    bead(gold, 0, 226, 3, 83, 65),
    bead(cinnabar, 0, 185, 26, 56, 16),
    bead(pearl, -23, 224, 35, 14, 21),
    ...fringe(cinnabar, gold, indigo, 0x097566),
  ],
} satisfies Record<string, Detail[]>;
export type Norigae = keyof typeof pieces;
export const designs = catalogKeys(pieces);
export function pendant(id: Norigae) {
  return pieces[id];
}

export const oldTassels: Record<string, Norigae> = {
  gold: "gourd",
  jade: "jade",
  pine: "jade",
  ivory: "jade",
  iris: "butterfly",
  indigo: "butterfly",
  berry: "plum",
  peach: "plum",
};
