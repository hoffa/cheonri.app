import type { Pace } from "../dialogue-pace.ts";
import type { Season } from "../seasons.ts";
import type { Appearance, Dye, Pattern } from "../appearance.ts";
export const en = {
  language: "English",
  seasons: {
    spring: "Spring",
    summer: "Summer",
    autumn: "Autumn",
    winter: "Winter",
  },
  jacketStyle: {
    hoejang: "Plum-trimmed hoejang",
    custom: "Custom",
    cotton: "Unbleached cotton",
    hemp: "Summer hemp",
    sky: "Pale blue ramie",
    rose: "Faded rose cotton",
    padded: "Slate quilted cotton",
  },
  skirtStyle: {
    custom: "Custom",
    indigo: "Deep indigo cotton",
    reed: "Tucked hemp",
    mist: "Mist blue ramie",
    chestnut: "Chestnut cotton",
    charcoal: "Quilted charcoal",
  },
  coat: {
    none: "No coat",
    vest: "Baeja vest",
    cream: "Ivory durumagi",
    ink: "Ink durumagi",
    pine: "Padded pine",
    plum: "Padded plum",
  },
  wrap: {
    none: "No wrap",
    ivory: "Cream wrap",
    red: "Madder wrap",
    lake: "Blue wrap",
  },
  shoes: {
    leather: "Dark leather",
    straw: "Straw · Jipsin",
    cloth: "Cotton shoes",
    red: "Ruby trim",
    jade: "Jade trim",
  },
  hairColor: { ink: "Black", chestnut: "Brown", ash: "Gray", silver: "Silver" },
  pet: {
    cream: "Cream Sapsali",
    black: "Black Sapsali",
    tabby: "Ginger tabby",
    chihuahua: "Long-haired Chihuahua",
  },
  norigae: {
    jade: "Jade",
    plum: "Plum",
    butterfly: "Butterfly",
    gourd: "Gourd",
  },
  speeds: {
    slow: "Text · Slow",
    normal: "Text · Normal",
    fast: "Text · Fast",
    instant: "Text · Instant",
  },
  ui: {
    category: "Category",
    history: "Historical note",
    draft: "Draft",
    turn: "Drag to turn",
    waist: "Waist",
    tops: "Jeogori",
    skirts: "Chima",
    trousers: "Baji",

    layers: "Layers",
    outerwear: "Outerwear",
    neck: "Neck wrap",
    footwear: "Shoes",
    newGame: "New game",
    resumeGame: "Continue",
    returnTitle: "Return to title",
    restartGame: "Start over and replace your saved journey?",
    skipChild: "Skip childhood",
    advance: "Next",
    speakTo: "Talk",

    resetView: "Reset camera",
    view: "Landscape view",
    textSpeed: "Dialogue speed",
    reveal: "Show full line",
    talk: "Talk",
    more: "Keep talking",
    give: "Give",
    goodbye: "See you later",
    lantern: "Hand lantern",
    music: "Music",
    pets: "Pets",
    companion: "Walking companion",
    season: "Season",
    gold: "Gold",
    face: "Face",
    eyes: "Eyes",
    brows: "Eyebrows",
    cheeks: "Cheek rouge",
    lips: "Lip rouge",
    language: "Language",
    title: "Cheonri · 천리",
    brand: "Cheonri",
    walk: "Walk around the courtyard",
    preview: "Character preview",
    desktop: "WASD or arrows to walk · Drag to look · Scroll to zoom",
    touch: "One finger to walk · Two to look · Pinch to zoom",
    wardrobe: "Wardrobe",
    notice: "Storage unavailable. Changes last until reload.",
    hanbok: "Hanbok",
    character: "Character",
    items: "Items",
    headwear: "Headwear",
    hairTone: "Hair color",
    hair: "Hair",
    tone: "Skin tone",
    pin: "Hair ornaments",
    cancel: "Cancel",
    save: "Save look",
  },
  eyes: { round: "Round", almond: "Almond", soft: "Soft", happy: "Smiling" },
  brows: { natural: "Natural", straight: "Straight", arched: "Arched" },
  cheeks: {
    bare: "Bare",
    peach: "Peach",
    rose: "Rose",
    yeonji: "Yeonji",
    freckles: "Freckles",
    beauty: "Beauty mark",
  },
  lips: { bare: "Bare", coral: "Coral", crimson: "Red", plum: "Plum" },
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
  stripes: "Stripes",
  patterns: {
    plain: "Plain",
    plum: "Plum",
    brocade: "Brocade",
    bands: "Saekdong",
  },
  cut: { skirt: "Skirt · Chima", pants: "Pants · Baji" },
  skin: { honey: "Honey", pearl: "Pearl", amber: "Amber", walnut: "Walnut" },
  hair: {
    shaved: "Shaved",
    crop: "Close crop",
    swept: "Side sweep",
    tied: "Low tie",

    jjok: "Low bun · Jjok",
    braid: "Braid",
    band: "Manggeon",
    balding: "Balding",
    bun: "High bun",
    twin: "Twin buns",
    short: "Short",
    sangtu: "Sangtu",
  },
  pin: {
    wood: "Wooden binyeo",
    binyeo: "Binyeo",
    daenggi: "Daenggi",
    blossom: "Blossom",
    gold: "Gold",
    none: "None",
  },
  hat: {
    cloth: "Headcloth",
    none: "Bareheaded",
    gat: "Gat",
    satgat: "Satgat",
    jobawi: "Jobawi",
    ayam: "Ayam",
  },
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
type Option =
  | "hairColor"
  | "shoes"
  | "wrap"
  | "coat"
  | "jacketStyle"
  | "skirtStyle"
  | "norigae"
  | "pet"
  | "eyes"
  | "brows"
  | "cheeks"
  | "lips"
  | "cut"
  | "skin"
  | "hair"
  | "pin"
  | "hat";
export type Messages = Pick<typeof en, "language" | "ui" | "stripes"> & {
  speeds: Record<Pace, string>;
  seasons: Record<Season, string>;
  dyes: Record<Dye, string>;
  patterns: Record<Pattern, string>;
  ornament: Record<
    Appearance["ornament"],
    { name: string; description: string }
  >;
} & { [K in Option]: Record<Appearance[K], string> };
