import { localized } from "../locales/format.ts";
import { fishermanText } from "../locales/story/fisherman.ts";
import type { ResidentId } from "./village.ts";
import { stock } from "../simulation/actions.ts";
import { initialLook } from "../appearance.ts";
import type { Resident } from "../simulation/story.ts";
import type { Dialogue, Option, Condition } from "../simulation/actions.ts";
import { places } from "./places.ts";
import { fish, fishIds } from "./fish.ts";

export const fisherman = {
  id: "fisherman" as const,
  name: fishermanText.name,
  look: {
    ...initialLook,
    cut: "pants",
    hair: "sangtu",
    pin: "none",
    hat: "satgat",
    jacketStyle: "cotton",
    pants: "hemp",
    skin: "amber",
    cheeks: "bare",
    eyes: "happy",
  },
  schedule: [
    { hour: 0, place: places.fisherHome, greeting: fishermanText.closed },
    {
      hour: 6,
      place: places.landing,
      activity: "fishStall",
      greeting: fishermanText.caught,
    },
    { hour: 18, place: places.fisherHome, greeting: fishermanText.closed },
  ],
  topics: [],
} satisfies Resident;
const stall = { at: "fishStall" } as const;
export const fisherStory: Dialogue<ResidentId> = {
  greetings: [
    {
      when: { all: [stall, { memory: "released" }] },
      line: fishermanText.released,
    },
    {
      when: { all: [stall, { memory: "net" }] },
      line: fishermanText.thanks,
    },
  ],
  choices: [
    ...stock("fishStall"),
    {
      command: "net",
      label: fishermanText.untangle,
      when: { all: [stall, { not: { memory: "net" } }] },
      next: {
        greetings: [
          {
            line: fishermanText.keepOrRelease,
          },
        ],
        choices: [
          {
            command: "keep",
            when: { not: { has: "crucian" } },
            label: fishermanText.keep,
            effects: [{ grant: "crucian" }, { remember: "net" }],
            reply: fishermanText.basket,
          },
          {
            command: "release",
            label: fishermanText.release,
            effects: [{ remember: "net" }, { remember: "released" }],
            reply: fishermanText.reeds,
          },
        ],
      },
    },
  ],
};
export const fishToday: Condition = { memory: "fishGift", when: "today" };
export const fishGifts = fishIds.map(
  (item): Option<ResidentId> & { when: Condition } => ({
    command: "gift-" + item,
    when: {
      all: [
        { has: item },
        { not: fishToday },
        { not: { memory: "dinner", when: "today" } },
      ],
    },
    label: localized((t, lang) => t.giftFish(fish[item].name[lang])),
    effects: [{ take: item }, { remember: "fishGift" }],
    reply: fishermanText.supper,
  }),
);
