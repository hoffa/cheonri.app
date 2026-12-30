// IDs are save data. Display names and colors can change independently.
export const dyes = {
  jade: { name: "Jade", color: 0x43a991 },
  ivory: { name: "Ivory", color: 0xffedc8 },
  peach: { name: "Peach", color: 0xfa9990 },
  indigo: { name: "Indigo", color: 0x415b95 },
  berry: { name: "Berry", color: 0xc53150 },
  iris: { name: "Iris", color: 0x7261aa },
  pine: { name: "Pine", color: 0x226c68 },
  cloud: { name: "Cloud", color: 0xe1cee1 },
  hemp: { name: "Undyed hemp", color: 0xc8ad82 },
  ink: { name: "Ink", color: 0x312b44 },
} as const;
export const patterns = {
  plain: "Plain",
  plum: "Plum",
  brocade: "Brocade",
  bands: "Saekdong",
};
export const cuts = { skirt: "Skirt · Chima", pants: "Pants · Baji" };
export type Dye = keyof typeof dyes;
export type Pattern = keyof typeof patterns;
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
  cut: keyof typeof cuts;
  jacket: Dye;
  skirt: Dye;
  pants: Dye;
  jacketPattern: Pattern;
  skirtPattern: Pattern;
  pantsPattern: Pattern;
  skin: keyof typeof tones;
  hair: keyof typeof styles;
  hat: keyof typeof hats;
  ornament: keyof typeof ornaments;
  pin: keyof typeof pins;
};

export const initialLook: Appearance = {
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
      // Older saves combined cut and dye in one bottom ID.
      if ("bottom" in data) {
        if (data.bottom === "pine" || data.bottom === "cloud") {
          look.cut = "pants";
          look.pants = data.bottom;
        } else if (data.bottom === "berry" || data.bottom === "iris") {
          look.skirt = data.bottom;
        }
      }
      restore("cut", cuts);
      restore("jacket", dyes);
      restore("skirt", dyes);
      restore("pants", dyes);
      restore("jacketPattern", patterns);
      restore("skirtPattern", patterns);
      restore("pantsPattern", patterns);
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
