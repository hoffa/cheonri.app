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
export const pins = ["blossom", "gold", "none"] as const;
export const hats = ["none", "gat", "satgat"] as const;
export const ornaments = ["none", "norigae", "pouch", "jangdo"] as const;
export type Appearance = {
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
    }
  } catch {
    return { ...initialLook };
  }
  return look;
}
