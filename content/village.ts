import { villageText } from "../locales/story/village.ts";
import { printer, teacher } from "./road.ts";
import { fisherman } from "./fisherman.ts";
import { dialogues, routes } from "./dialogue.ts";
import { places } from "./places.ts";
import { merchant } from "./market.ts";
import { father } from "./father.ts";
import { initialLook } from "../appearance.ts";
import type { Gift, Resident, Village } from "../simulation/story.ts";

const pouch: Gift = {
  id: "plum-pouch",
  name: villageText.pouch,
  wear: { ornament: "pouch", pouchColor: "berry" },
};
export const mother = {
  id: "mother" as const,
  name: villageText.mother,
  look: {
    ...initialLook,
    jacket: "ivory",
    jacketPattern: "plum",
    skirt: "indigo",
    pin: "binyeo",
    eyes: "soft",
    cheeks: "bare",
  },
  schedule: [
    {
      hour: 0,
      place: places.home,
      greeting: villageText.night,
    },
    {
      hour: 6,
      place: places.home,
      greeting: villageText.morning,
    },
    {
      hour: 9,
      place: places.jars,
      activity: "jars",
      greeting: villageText.jars,
    },
    {
      hour: 12,
      place: places.tea,
      greeting: villageText.tea,
    },
    {
      hour: 16,
      place: places.pond,
      greeting: villageText.pond,
    },
    {
      hour: 19,
      place: places.home,
      greeting: villageText.evening,
    },
  ],
  topics: [
    {
      ask: villageText.askBowl,
      answer: villageText.bowl,
    },
    {
      ask: villageText.askCity,
      answer: villageText.city,
    },
  ],
  gift: {
    item: pouch,
    affection: 5,
    thanks: villageText.thanks,
    today: villageText.later,
    later: villageText.nextDay,
  },
} satisfies Resident;
const residents = [
  mother,
  father,
  merchant,
  fisherman,
  printer,
  teacher,
] as const;
export type ResidentId = (typeof residents)[number]["id"];

export const village: Village = {
  residents,
  keepsakes: [pouch],
  dialogues,
  routes,
};
