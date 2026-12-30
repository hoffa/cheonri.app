import { designs, oldTassels, type Norigae } from "./norigae.ts";
// IDs are save data. Display names and colors can change independently.
export const dyes = {
  jade: { color: 0x43a991 },
  ivory: { color: 0xffedc8 },
  peach: { color: 0xfa9990 },
  indigo: { color: 0x415b95 },
  berry: { color: 0xc53150 },
  iris: { color: 0x7261aa },
  pine: { color: 0x226c68 },
  cloud: { color: 0xe1cee1 },
  hemp: { color: 0xc8ad82 },
  ink: { color: 0x312b44 },
} as const;
export const patterns = ["plain", "plum", "brocade", "bands"] as const;
export const cuts = ["skirt", "pants"] as const;
export type Dye = keyof typeof dyes;
export type Pattern = (typeof patterns)[number];
export const tones = {
  honey: { color: 0xffc395 },
  pearl: { color: 0xffdcc4 },
  amber: { color: 0xd68c60 },
  walnut: { color: 0x95553e },
};
export const styles = ["bun", "twin", "short", "sangtu"] as const;
export const pins = ["blossom", "gold", "binyeo", "daenggi", "none"] as const;
export const hats = ["none", "gat", "satgat", "jobawi", "ayam"] as const;
export const dyeable = ["pouch", "jangdo"] as const;
export const ornaments = ["none", "norigae", ...dyeable] as const;
type Accessory = (typeof dyeable)[number];
export const accents = { ...dyes, gold: { color: 0xffbd3e } };
type Accent = keyof typeof accents;
export const palettes: Record<Accessory, readonly Accent[]> = {
  pouch: ["indigo", "berry", "jade", "peach", "iris", "gold", "pine", "ink"],
  jangdo: ["ink", "pine", "berry", "ivory", "indigo", "gold"],
};
export const pets = ["cream", "black", "tabby"] as const;
export type PreviewMode = "outfit" | "face" | "pet";
export const eyes = ["round", "almond", "soft", "happy"] as const;
export const brows = ["natural", "straight", "arched"] as const;
export const cheeks = {
  bare: null,
  peach: 0xfe7f7c,
  rose: 0xe95163,
  yeonji: 0xb8202f,
};
export const lips = {
  bare: null,
  coral: 0xeb6550,
  crimson: 0xc8253c,
  plum: 0x822646,
};
export type Appearance = Record<`${Accessory}Color`, Accent> & {
  norigae: Norigae;
  pet: (typeof pets)[number];
  eyes: (typeof eyes)[number];
  brows: (typeof brows)[number];
  cheeks: keyof typeof cheeks;
  lips: keyof typeof lips;
  cut: (typeof cuts)[number];
  jacket: Dye;
  skirt: Dye;
  pants: Dye;
  jacketPattern: Pattern;
  skirtPattern: Pattern;
  pantsPattern: Pattern;
  skin: keyof typeof tones;
  hair: (typeof styles)[number];
  hat: (typeof hats)[number];
  ornament: (typeof ornaments)[number];
  pin: (typeof pins)[number];
};

export const initialLook: Appearance = {
  pet: "cream",
  eyes: "round",
  brows: "natural",
  cheeks: "peach",
  lips: "bare",
  jacket: "jade",
  cut: "skirt",
  skirt: "berry",
  pants: "pine",
  jacketPattern: "plain",
  skirtPattern: "plain",
  pantsPattern: "plain",
  skin: "honey",
  hair: "bun",
  pin: "blossom",
  hat: "none",
  ornament: "none",
  norigae: "jade",
  pouchColor: "indigo",
  jangdoColor: "ink",
};
export const saveKey = "cheonri.appearance.v1";

export function decodeLook(raw: string | null): Appearance {
  const look = { ...initialLook };
  if (!raw) {
    return look;
  }
  try {
    const data: unknown = JSON.parse(raw);
    if (typeof data === "object" && data !== null) {
      function restore<K extends keyof Appearance>(
        key: K,
        options: readonly Appearance[K][],
      ) {
        const id: unknown = Object.getOwnPropertyDescriptor(data, key)?.value;
        if (typeof id === "string" && options.includes(id as Appearance[K])) {
          look[key] = id as Appearance[K];
        }
      }
      // Older saves combined cut and dye in one bottom ID.
      if ("bottom" in data) {
        if (data.bottom === "pine" || data.bottom === "cloud") {
          look.cut = "pants";
          look.pants = data.bottom;
        } else if (data.bottom === "berry" || data.bottom === "iris") {
          look.skirt = data.bottom;
        }
      }
      restore("pet", pets);
      restore("eyes", eyes);
      restore("brows", brows);
      restore("cheeks", Object.keys(cheeks) as Appearance["cheeks"][]);
      restore("lips", Object.keys(lips) as Appearance["lips"][]);
      restore("cut", cuts);
      restore("jacket", Object.keys(dyes) as (keyof typeof dyes)[]);
      restore("skirt", Object.keys(dyes) as (keyof typeof dyes)[]);
      restore("pants", Object.keys(dyes) as (keyof typeof dyes)[]);
      restore("jacketPattern", patterns);
      restore("skirtPattern", patterns);
      restore("pantsPattern", patterns);
      restore("skin", Object.keys(tones) as (keyof typeof tones)[]);
      restore("hair", styles);
      restore("pin", pins);
      restore("hat", hats);
      restore("ornament", ornaments);
      if (
        !("norigae" in data) &&
        "norigaeColor" in data &&
        typeof data.norigaeColor === "string" &&
        Object.hasOwn(oldTassels, data.norigaeColor)
      ) {
        look.norigae = oldTassels[data.norigaeColor] ?? initialLook.norigae;
      }
      restore("norigae", designs);
      for (const item of dyeable) {
        restore(`${item}Color`, palettes[item]);
      }
    }
  } catch {
    return { ...initialLook };
  }
  return look;
}
