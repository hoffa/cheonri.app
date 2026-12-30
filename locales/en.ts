import type { Appearance, Dye, Pattern } from "../appearance.ts";
export const en = {
  language: "English",
  ui: {
    language: "Language",
    title: "Cheonri · 천리",
    brand: "Cheonri",
    walk: "Walk around the courtyard",
    preview: "Character preview",
    desktop: "WASD or arrows to walk · Drag to rotate",
    touch: "One finger to walk · Two to rotate",
    wardrobe: "Wardrobe",
    notice: "Storage unavailable. This look lasts until reload.",
    left: "Turn left",
    right: "Turn right",
    hanbok: "Hanbok",
    character: "Character",
    items: "Items",
    headwear: "Headwear",
    accessory: "Waist accessory",
    top: "Jacket · Jeogori",
    bottom: "Lower garment",
    hair: "Hair",
    tone: "Skin tone",
    pin: "Hair pin",
    cancel: "Cancel",
    save: "Save look",
  },
  parts: { jacket: "Jacket", skirt: "Skirt", pants: "Pants" },
  dyes: {
    jade: "Jade",
    ivory: "Ivory",
    peach: "Peach",
    indigo: "Indigo",
    berry: "Berry",
    iris: "Iris",
    pine: "Pine",
    cloud: "Cloud",
    hemp: "Undyed hemp",
    ink: "Ink",
  },
  patterns: {
    plain: "Plain",
    plum: "Plum",
    brocade: "Brocade",
    bands: "Saekdong",
  },
  cut: { skirt: "Skirt · Chima", pants: "Pants · Baji" },
  skin: { honey: "Honey", pearl: "Pearl", amber: "Amber", walnut: "Walnut" },
  hair: {
    bun: "High bun",
    twin: "Twin buns",
    short: "Short",
    sangtu: "Sangtu",
  },
  pin: { blossom: "Blossom", gold: "Gold", none: "None" },
  hat: { none: "Bareheaded", gat: "Gat", satgat: "Satgat" },
  ornament: {
    none: { name: "None", description: "No waist accessory" },
    norigae: {
      name: "Norigae",
      description: "Knotted pendant with a silk tassel",
    },
    pouch: {
      name: "Bokjumeoni",
      description: "Drawstring pouch for good fortune",
    },
    jangdo: {
      name: "Jangdo",
      description: "Small knife in a decorated sheath",
    },
  },
};
type Option = "cut" | "skin" | "hair" | "pin" | "hat";
export type Messages = Pick<typeof en, "language" | "ui" | "parts"> & {
  dyes: Record<Dye, string>;
  patterns: Record<Pattern, string>;
  ornament: Record<
    Appearance["ornament"],
    { name: string; description: string }
  >;
} & { [K in Option]: Record<Appearance[K], string> };
