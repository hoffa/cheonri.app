import { marketText } from "../locales/story/market.ts";
import { places } from "./places.ts";
import { initialLook } from "../appearance.ts";
import type { Resident } from "../simulation/story.ts";

export const merchant = {
  id: "merchant" as const,
  name: marketText.name,
  look: {
    ...initialLook,
    hair: "twin",
    pin: "daenggi",
    jacket: "berry",
    skirt: "pine",
    eyes: "almond",
    jacketPattern: "bands",
  },
  schedule: [
    { hour: 0, place: places.cottage, greeting: marketText.closed },
    {
      hour: 7,
      place: places.stall,
      activity: "market",
      greeting: marketText.greeting,
    },
    { hour: 20, place: places.cottage, greeting: marketText.closed },
  ],
  topics: [
    {
      ask: marketText.askYakgwa,
      answer: marketText.yakgwa,
    },
  ],
} satisfies Resident;
