import { fatherText } from "../locales/story/father.ts";
import { places } from "./places.ts";
import { initialLook } from "../appearance.ts";
import type { Resident } from "../simulation/story.ts";

export const father = {
  id: "father" as const,
  name: fatherText.name,
  look: {
    ...initialLook,
    hair: "sangtu",
    pin: "none",
    jacketStyle: "hemp",
    cut: "pants",
    pants: "indigo",
    skin: "amber",
    brows: "straight",
    eyes: "happy",
    cheeks: "bare",
  },
  schedule: [
    {
      hour: 0,
      place: places.fatherHome,
      greeting: fatherText.cooling,
    },
    {
      hour: 6,
      place: places.kiln,
      activity: "pottery",
      greeting: fatherText.wheel,
    },
    {
      hour: 19,
      place: places.fatherHome,
      greeting: fatherText.evening,
    },
  ],
  topics: [],
} satisfies Resident;
