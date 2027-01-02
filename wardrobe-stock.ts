import {
  appearanceOptions as options,
  customize,
  palettes,
  patterns,
  type Appearance,
  type PreviewMode,
} from "./appearance.ts";
import { catalogKeys } from "./keys.ts";
import type { Messages } from "./locales/en.ts";
import type { ModelPart } from "./model-parts.ts";

type Label = (t: Messages) => string;
export type Item = {
  id: string;
  label: Label;
  parts: Partial<Appearance>;
};
type Shelf = {
  name: keyof Messages["ui"];
  items: Item[];
  model: ModelPart | "pet";
};
type Single =
  | "coat"
  | "wrap"
  | "shoes"
  | "skin"
  | "pin"
  | "hat"
  | "eyes"
  | "brows"
  | "cheeks"
  | "lips"
  | "pet";

function singles<K extends Single>(
  key: K,
  ids: readonly Appearance[K][],
  labels: (t: Messages) => Record<Appearance[K], string>,
): Item[] {
  return ids.map((id) => ({
    id: key + "." + id,
    label: (t) => labels(t)[id],
    parts: { [key]: id },
  }));
}

function garments(part: "jacket" | "skirt" | "pants") {
  const items: Item[] = [];
  const cut: Partial<Appearance> = part === "jacket" ? {} : { cut: part };
  if (part === "jacket") {
    for (const id of options.jacketStyle) {
      if (id !== "custom") {
        items.push({
          id: "jacket." + id,
          label: (t) => t.jacketStyle[id],
          parts: { jacketStyle: id },
        });
      }
    }
  }
  if (part === "skirt") {
    for (const id of options.skirtStyle) {
      if (id !== "custom") {
        items.push({
          id: "skirt." + id,
          label: (t) => t.skirtStyle[id],
          parts: { cut: "skirt", skirtStyle: id },
        });
      }
    }
  }

  // A patterned garment replaces the entire finish in one selection.
  for (const pattern of patterns) {
    for (const dye of options[part]) {
      const parts: Partial<Appearance> = {
        ...cut,
        [part]: dye,
        [`${part}Pattern`]: pattern,
      };
      if (part !== "pants") {
        parts[`${part}Style`] = "custom";
      }

      items.push({
        id: [part, pattern, dye].join("."),
        parts,
        label: (t) =>
          pattern === "plain"
            ? t.dyes[dye]
            : t.dyes[dye] + " · " + t.patterns[pattern],
      });
    }
  }

  return items;
}

function accessories() {
  const items: Item[] = [
    {
      id: "waist.none",
      parts: { ornament: "none" },
      label: (t) => t.ornament.none.name,
    },
  ];
  for (const norigae of options.norigae) {
    items.push({
      id: "norigae." + norigae,
      parts: { ornament: "norigae", norigae },
      label: (t) => t.ornament.norigae.name + " · " + t.norigae[norigae],
    });
  }

  for (const ornament of catalogKeys(palettes)) {
    for (const dye of palettes[ornament]) {
      items.push({
        id: ornament + "." + dye,
        parts: { ornament, [`${ornament}Color`]: dye },
        label: (t) =>
          t.ornament[ornament].name +
          " · " +
          (dye === "gold" ? t.ui.gold : t.dyes[dye]),
      });
    }
  }

  return items;
}

function haircuts() {
  const items: Item[] = [];
  for (const hairColor of options.hairColor) {
    for (const hair of options.hair) {
      if (hair === "shaved" && hairColor !== "ink") {
        continue;
      }

      items.push({
        id: "hair." + hair + "." + hairColor,
        parts: hair === "shaved" ? { hair } : { hair, hairColor },
        label: (t) =>
          hair === "shaved"
            ? t.hair[hair]
            : t.hair[hair] + " · " + t.hairColor[hairColor],
      });
    }
  }

  return items;
}

export const shelves = {
  jacket: { name: "tops", model: "jacket", items: garments("jacket") },
  skirt: { name: "skirts", model: "bottom", items: garments("skirt") },
  pants: { name: "trousers", model: "bottom", items: garments("pants") },
  coat: {
    name: "outerwear",
    model: "jacket",
    items: singles("coat", options.coat, (t) => t.coat),
  },
  wrap: {
    name: "neck",
    model: "wrap",
    items: singles("wrap", options.wrap, (t) => t.wrap),
  },
  shoes: {
    name: "footwear",
    model: "shoes",
    items: singles("shoes", options.shoes, (t) => t.shoes),
  },
  hair: { name: "hair", model: "head", items: haircuts() },
  skin: {
    name: "tone",
    model: "head",
    items: singles("skin", options.skin, (t) => t.skin),
  },
  pin: {
    name: "pin",
    model: "head",
    items: singles("pin", options.pin, (t) => t.pin),
  },
  eyes: {
    name: "eyes",
    model: "head",
    items: singles("eyes", options.eyes, (t) => t.eyes),
  },
  brows: {
    name: "brows",
    model: "head",
    items: singles("brows", options.brows, (t) => t.brows),
  },
  cheeks: {
    name: "cheeks",
    model: "head",
    items: singles("cheeks", options.cheeks, (t) => t.cheeks),
  },
  lips: {
    name: "lips",
    model: "head",
    items: singles("lips", options.lips, (t) => t.lips),
  },
  hat: {
    name: "headwear",
    model: "head",
    items: singles("hat", options.hat, (t) => t.hat),
  },
  ornament: { name: "waist", model: "ornament", items: accessories() },
  pet: {
    name: "companion",
    model: "pet",
    items: singles("pet", options.pet, (t) => t.pet),
  },
} as const satisfies Record<string, Shelf>;
export type Rack = keyof typeof shelves;
export const pages = [
  { title: "hanbok", mode: "outfit", racks: ["jacket", "skirt", "pants"] },
  { title: "layers", mode: "outfit", racks: ["coat", "wrap", "shoes"] },
  { title: "character", mode: "outfit", racks: ["hair", "skin", "pin"] },
  { title: "face", mode: "face", racks: ["eyes", "brows", "cheeks", "lips"] },
  { title: "items", mode: "outfit", racks: ["hat", "ornament"] },
  { title: "pets", mode: "pet", racks: ["pet"] },
] as const satisfies readonly {
  title: keyof Messages["ui"];
  mode: PreviewMode;
  racks: readonly Rack[];
}[];

export function equip(look: Appearance, item: Item) {
  let next = { ...look, ...item.parts };
  const { hair, pin, jacketStyle } = item.parts;
  if (hair) {
    next = customize(next, "hair", hair);
  }
  if (pin) {
    next = customize(next, "pin", pin);
  }
  if (jacketStyle) {
    next.coat = "none";
  }

  return next;
}

export function equipped(look: Appearance, item: Item) {
  return catalogKeys(item.parts).every((k) => look[k] === item.parts[k]);
}

export function angleFor({ parts }: Item) {
  if (
    parts.pin === "binyeo" ||
    parts.pin === "daenggi" ||
    parts.hair === "braid" ||
    parts.hair === "jjok" ||
    parts.hair === "tied"
  ) {
    return Math.PI * 0.81;
  }
  if (parts.hair || parts.pin || parts.hat) {
    return 0;
  }

  return undefined;
}

export const iconColumns = 16;
export const icons = catalogKeys(shelves).flatMap((rack) =>
  shelves[rack].items.map((item) => ({ rack, item })),
);
