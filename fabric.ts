import { dyes, type Dye, type Pattern } from "./appearance.ts";

// Five petals and a contrasting center, read top to bottom.
const blossom = [
  "....ppp....",
  "...ppppp...",
  "...ppppp...",
  ".pp.ppp.pp.",
  "pppppgppppp",
  "ppppgggpppp",
  ".ppppgpppp.",
  "..ppp.ppp..",
  ".pppp.pppp.",
  ".pppp.pppp.",
  "..pp...pp..",
];

// A 16-pixel repeat shared by the swatch and the fabric on the 3D model.
export function textile(dye: Dye, pattern: Pattern) {
  const base = dyes[dye].color;
  const tile = new Uint8ClampedArray(16 * 16 * 4);

  function stitch(x: number, y: number, rgb: number) {
    const i = 4 * (16 * y + x);
    tile[i] = (rgb >> 16) & 255;
    tile[i + 1] = (rgb >> 8) & 255;
    tile[i + 2] = rgb & 255;
    tile[i + 3] = 255;
  }

  const light = dye === "ivory" || dye === "cloud" || dye === "hemp";
  const gold = light ? 0x9c4e22 : 0xffcd5b;
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      let thread: number = base;
      const dx = Math.abs(x - 8);
      const dy = Math.abs(y - 8);
      switch (pattern) {
        case "plain":
          break;
        case "plum": {
          const pixel = blossom[y - 3]?.[x - 3];
          if (pixel === "p") {
            thread = light ? 0xda3657 : 0xffc6cb;
          }
          if (pixel === "g") {
            thread = gold;
          }
          if (dx + dy >= 15) {
            thread = gold;
          }

          break;
        }

        case "brocade":
          if (dx + dy === 8 || dx + dy === 7 || Math.max(dx, dy) === 3) {
            thread = gold;
          }
          if (dx + dy <= 1 || dx + dy >= 15) {
            thread = 0xf17557;
          }

          break;
        case "bands":
          thread =
            [
              base,
              base,
              0xffd34c,
              0xc7414a,
              0x47997a,
              0x464997,
              0xffecd5,
              base,
            ][Math.floor(y / 2)] ?? base;
          break;
      }

      stitch(x, y, thread);
    }
  }

  return tile;
}
