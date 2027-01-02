// Everyday garments inspired by late Joseon dress. Colors and proportions
// are art direction for the small character, not reproductions of artifacts.
import type { Appearance } from "./appearance.ts";

type Cloth = {
  color: number;
  weave: "cotton" | "hemp" | "ramie" | "quilted";
};
type Jeogori = Cloth & {
  cuff: number;
  tie: number;
  sleeve: number;
  length: number;
};
type Chima = Cloth & {
  facing: number;
  fullness: number;
  lift: number;
};

export const jeogori = {
  cotton: {
    color: 0xeee5d3,
    weave: "cotton",
    cuff: 0xfff8ea,
    tie: 0x73675c,
    sleeve: 1,
    length: 0,
  },
  hemp: {
    color: 0xc6a879,
    weave: "hemp",
    cuff: 0x9e805a,
    tie: 0x644937,
    sleeve: 0.9,
    length: 0.052,
  },
  sky: {
    color: 0xb2cfce,
    weave: "ramie",
    cuff: 0xe3ece2,
    tie: 0x456475,
    sleeve: 1.04,
    length: -0.024,
  },
  // Contrast trim inspired by the hoejang jeogori in Shin Yun-bok's Miindo.
  hoejang: {
    color: 0xede1b1,
    weave: "cotton",
    cuff: 0x713252,
    tie: 0xb74432,
    sleeve: 0.96,
    length: -0.022,
  },
  rose: {
    color: 0xce958a,
    weave: "cotton",
    cuff: 0x895252,
    tie: 0x653941,
    sleeve: 0.96,
    length: 0.023,
  },
  padded: {
    color: 0x798698,
    weave: "quilted",
    cuff: 0x444e62,
    tie: 0x343844,
    sleeve: 1.14,
    length: 0.074,
  },
} satisfies Record<string, Jeogori>;

export const chima = {
  indigo: {
    color: 0x354d70,
    weave: "cotton",
    facing: 0x26354d,
    fullness: 1,
    lift: 0,
  },
  reed: {
    color: 0xb6a285,
    weave: "hemp",
    facing: 0x80694e,
    fullness: 0.92,
    lift: 0.113,
  },
  mist: {
    color: 0x82a6ac,
    weave: "ramie",
    facing: 0x637f87,
    fullness: 1.065,
    lift: 0.038,
  },
  chestnut: {
    color: 0x925c4c,
    weave: "cotton",
    facing: 0x613e38,
    fullness: 0.955,
    lift: 0.077,
  },
  charcoal: {
    color: 0x544f58,
    weave: "quilted",
    facing: 0x353039,
    fullness: 1.035,
    lift: 0.012,
  },
} satisfies Record<string, Chima>;

export function jacketFor(look: Appearance) {
  return look.jacketStyle === "custom" ? undefined : jeogori[look.jacketStyle];
}

export function skirtFor(look: Appearance) {
  return look.cut === "pants" || look.skirtStyle === "custom"
    ? undefined
    : chima[look.skirtStyle];
}

// Low-contrast thread changes are baked into the existing texture atlas.
export function wovenTile({ color, weave }: Cloth) {
  const tile = new Uint8ClampedArray(16 * 16 * 4);
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      let shift = 0;
      switch (weave) {
        case "cotton":
          shift = (x + y) % 2 === 0 ? 2 : -2;
          break;
        case "hemp":
          shift = (x % 4 === 0 ? -13 : 2) + (y % 4 === 0 ? 8 : 0);
          break;
        case "ramie":
          shift = (x % 3 === 0 ? 7 : -3) + (y % 2 === 0 ? 3 : 0);
          break;
        case "quilted":
          shift = x % 8 === 0 ? -19 : 0;
          if (x % 8 === 1) {
            shift = 9;
          }

          break;
      }

      const i = (16 * y + x) * 4;
      tile[i] = (color >> 16) + shift;
      tile[i + 1] = ((color >> 8) & 255) + shift;
      tile[i + 2] = (color & 255) + shift;
      tile[i + 3] = 255;
    }
  }

  return tile;
}
