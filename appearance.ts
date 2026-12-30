// IDs are save data. Display names and colors can change independently.
export const jackets = {
  jade: { name: "Jade", color: 0x43a991 },
  ivory: { name: "Ivory", color: 0xffedc8 },
  peach: { name: "Peach", color: 0xfa9990 },
  indigo: { name: "Indigo", color: 0x415b95 },
};
export const bottoms = {
  berry: { name: "Berry", color: 0xc53150, cut: "chima" },
  iris: { name: "Iris", color: 0x7261aa, cut: "chima" },
  pine: { name: "Pine", color: 0x226c68, cut: "baji" },
  cloud: { name: "Cloud", color: 0xe1cee1, cut: "baji" },
} as const;
export const tones = {
  honey: { name: "Honey", color: 0xffc395 },
  pearl: { name: "Pearl", color: 0xffdcc4 },
  amber: { name: "Amber", color: 0xd68c60 },
  walnut: { name: "Walnut", color: 0x95553e },
};
export const styles = {
  bun: "High bun",
  twin: "Twin buns",
  short: "Short",
  sangtu: "Sangtu",
};
export const pins = { blossom: "Blossom", gold: "Gold", none: "None" };

export const hats = { none: "Bareheaded", gat: "Gat", satgat: "Satgat" };
export const ornaments = {
  none: { name: "None", description: "No waist accessory" },
  norigae: {
    name: "Norigae",
    description: "Knotted pendant with a silk tassel",
  },
  pouch: {
    name: "Bokjumeoni",
    description: "Drawstring pouch for good fortune",
  },
  jangdo: { name: "Jangdo", description: "Small knife in a decorated sheath" },
};
export type Appearance = {
  jacket: keyof typeof jackets;
  bottom: keyof typeof bottoms;
  skin: keyof typeof tones;
  hair: keyof typeof styles;
  hat: keyof typeof hats;
  ornament: keyof typeof ornaments;
  pin: keyof typeof pins;
};

export const outfits = [
  { name: "Lotus", jacket: "jade", bottom: "berry" },
  { name: "Wisteria", jacket: "ivory", bottom: "iris" },
  { name: "Camellia", jacket: "peach", bottom: "pine" },
  { name: "Moonlit", jacket: "indigo", bottom: "cloud" },
] as const satisfies readonly (Pick<Appearance, "jacket" | "bottom"> & {
  name: string;
})[];

export const initialLook: Appearance = {
  jacket: "jade",
  bottom: "berry",
  skin: "honey",
  hair: "bun",
  pin: "blossom",
  hat: "none",
  ornament: "none",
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
        options: Record<Appearance[K], unknown>,
      ) {
        const id: unknown = Object.getOwnPropertyDescriptor(data, key)?.value;
        if (typeof id === "string" && Object.hasOwn(options, id)) {
          look[key] = id as Appearance[K];
        }
      }
      restore("jacket", jackets);
      restore("bottom", bottoms);
      restore("skin", tones);
      restore("hair", styles);
      restore("pin", pins);
      restore("hat", hats);
      restore("ornament", ornaments);
    }
  } catch {
    return { ...initialLook };
  }
  return look;
}
