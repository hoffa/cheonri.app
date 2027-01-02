import { coats, wraps, shoes, hairColors } from "./layers.ts";
import { jeogori, chima } from "./hanbok.ts";
import { catalogKeys } from "./keys.ts";
import { designs, oldTassels } from "./norigae.ts";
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
export const styles = [
  "bun",
  "twin",
  "short",
  "sangtu",
  "jjok",
  "braid",
  "band",
  "balding",
  "shaved",
  "crop",
  "swept",
  "tied",
] as const;
export const pins = [
  "blossom",
  "gold",
  "binyeo",
  "wood",
  "daenggi",
  "none",
] as const;
export const hats = [
  "none",
  "gat",
  "satgat",
  "jobawi",
  "ayam",
  "cloth",
] as const;
export const dyeable = ["pouch", "jangdo"] as const;
export const ornaments = ["none", "norigae", ...dyeable] as const;
type Accessory = (typeof dyeable)[number];
export const accents = { ...dyes, gold: { color: 0xffbd3e } };
type Accent = keyof typeof accents;
export const palettes: Record<Accessory, readonly Accent[]> = {
  pouch: ["indigo", "berry", "jade", "peach", "iris", "gold", "pine", "ink"],
  jangdo: ["ink", "pine", "berry", "ivory", "indigo", "gold"],
};
export const pets = ["cream", "black", "tabby", "chihuahua"] as const;
export type PreviewMode = "outfit" | "face" | "pet";
export const eyes = ["round", "almond", "soft", "happy"] as const;
export const brows = ["natural", "straight", "arched"] as const;
export const cheeks = {
  bare: null,
  peach: 0xfe7f7c,
  rose: 0xe95163,
  yeonji: 0xb8202f,
  freckles: 0x96523c,
  beauty: 0x553131,
};
export const lips = {
  bare: null,
  coral: 0xeb6550,
  crimson: 0xc8253c,
  plum: 0x822646,
};
// These lists define both the fields and the IDs accepted from a save.
const dyeIds = catalogKeys(dyes);
export const appearanceOptions = {
  pet: pets,
  eyes,
  brows,
  cheeks: catalogKeys(cheeks),
  lips: catalogKeys(lips),
  cut: cuts,
  jacketStyle: ["custom", ...catalogKeys(jeogori)] as const,
  skirtStyle: ["custom", ...catalogKeys(chima)] as const,
  jacket: dyeIds,
  skirt: dyeIds,
  pants: dyeIds,
  jacketPattern: patterns,
  skirtPattern: patterns,
  pantsPattern: patterns,
  skin: catalogKeys(tones),
  hair: styles,
  hairColor: catalogKeys(hairColors),
  coat: catalogKeys(coats),
  wrap: catalogKeys(wraps),
  shoes: catalogKeys(shoes),
  pin: pins,
  hat: hats,
  ornament: ornaments,
  norigae: designs,
};
type Options = typeof appearanceOptions;
export type Appearance = Record<`${Accessory}Color`, Accent> & {
  [K in keyof Options]: Options[K][number];
};

export const initialLook: Appearance = {
  pet: "cream",
  eyes: "round",
  brows: "natural",
  cheeks: "peach",
  lips: "bare",
  jacketStyle: "custom",
  skirtStyle: "custom",
  jacket: "ivory",
  cut: "skirt",
  skirt: "indigo",
  pants: "pine",
  jacketPattern: "plain",
  skirtPattern: "plain",
  pantsPattern: "plain",
  skin: "honey",
  hair: "braid",
  hairColor: "ink",
  coat: "none",
  wrap: "none",
  shoes: "straw",
  pin: "daenggi",
  hat: "none",
  ornament: "none",
  norigae: "jade",
  pouchColor: "indigo",
  jangdoColor: "ink",
};
export const saveKey = "cheonri.appearance.v1";

export function decodeLook(raw: string | null): Appearance {
  const look = { ...initialLook };
  if (raw === null) {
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
        const match = options.find((option) => option === id);
        if (match !== undefined) {
          look[key] = match;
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
      if (
        !("norigae" in data) &&
        "norigaeColor" in data &&
        typeof data.norigaeColor === "string" &&
        Object.hasOwn(oldTassels, data.norigaeColor)
      ) {
        look.norigae = oldTassels[data.norigaeColor] ?? initialLook.norigae;
      }

      for (const key of catalogKeys(appearanceOptions)) {
        restore(key, appearanceOptions[key]);
      }

      for (const item of dyeable) {
        restore(`${item}Color`, palettes[item]);
      }
    }
  } catch {
    return { ...initialLook };
  }

  return look;
}

export function isBinyeo(pin: Appearance["pin"]) {
  return pin === "binyeo" || pin === "wood";
}

// A hat may conceal a saved pin. Explicitly choosing a pin uncovers it.
export function coversPin({ pin, hat }: Appearance) {
  return (
    hat !== "none" &&
    (hat === "cloth" ||
      hat === "ayam" ||
      hat === "jobawi" ||
      isBinyeo(pin) ||
      pin === "daenggi")
  );
}

export function exposedScalp(style: Appearance["hair"]) {
  return style === "balding" || style === "shaved" || style === "crop";
}

function supportFor({ pin, hair }: Appearance): Appearance["hair"] {
  const bare = exposedScalp(hair);
  if (isBinyeo(pin) && (hair === "braid" || bare)) {
    return "jjok";
  }
  if (bare && pin !== "none") {
    return pin === "daenggi" ? "braid" : "short";
  }

  return hair;
}

export function customize<K extends keyof Appearance>(
  look: Appearance,
  key: K,
  id: Appearance[K],
): Appearance {
  const next = { ...look, [key]: id };
  if (key === "pin" && next.pin !== "none") {
    if (coversPin(next)) {
      next.hat = "none";
    }

    next.hair = supportFor(next);
  }
  if (key === "hair") {
    next.hat = "none";
    if (supportFor(next) !== next.hair) {
      next.pin = "none";
    }
  }

  return next;
}
