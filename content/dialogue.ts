import { localized } from "../locales/format.ts";
import { dialogueText } from "../locales/story/dialogue.ts";
import { printerStory, teacherStory } from "./road.ts";
import type { ResidentId } from "./village.ts";
import { stock } from "../simulation/actions.ts";
import { fishGifts, fishToday, fisherStory } from "./fisherman.ts";
import type { Condition, Dialogue, Route } from "../simulation/actions.ts";
import { glazeCost } from "../simulation/inventory.ts";
import { words } from "../locales/story/kiln.ts";
import { lines } from "../locales/story/market.ts";

export const seats = {
  mother: { x: -1.36, z: -2.15, facing: 1.2 },
  father: { x: 1.36, z: -2.15, facing: -1.2 },
  player: { x: 0, z: 0.02, facing: Math.PI },
};

const sweet = { memory: "gift", when: "today" } as const;
const tea = { memory: "tea", when: "today" } as const;
const ate = { memory: "dinner", when: "today" } as const;
const wheel = { at: "pottery" } as const;
const evening = { not: { before: 17 } } as const;
const last: Dialogue<ResidentId> = {
  greetings: [{ when: sweet, line: lines.sweetEnd }, { line: lines.end }],
};
const second: Dialogue<ResidentId> = {
  speaker: "father",
  greetings: [{ when: tea, line: lines.toast }, { line: lines.father }],
  choices: [
    { command: "share", when: sweet, label: lines.share, next: last },
    { command: "share", when: { not: sweet }, label: lines.last, next: last },
  ],
};
const supper: Dialogue<ResidentId> = {
  greetings: [
    {
      when: fishToday,
      line: dialogueText.fishDinner,
    },
    { line: lines.rice },
  ],
  choices: [
    { command: "pass", when: tea, label: lines.pour, next: second },
    { command: "pass", when: { not: tea }, label: lines.pass, next: second },
  ],
};
const canDine: Condition = {
  all: [{ not: ate }, { any: [evening, "made", sweet, fishToday] }],
};
export const dialogues = {
  printer: printerStory,
  teacher: teacherStory,
  fisherman: fisherStory,
  mother: {
    greetings: [
      { when: { memory: "gift", when: "yesterday" }, line: lines.morning },
      { when: "displayed", line: words.memory },
    ],
    choices: [
      ...fishGifts,
      {
        command: "work",
        label: dialogueText.askWork,
        when: { not: "onDelivery" },
        effects: [{ remember: "workHint" }],
        reply: dialogueText.workHint,
      },
      {
        command: "invite",
        when: { not: "made" },
        label: words.invitation,
        effects: [{ remember: "invited" }, { forget: "workHint" }],
        reply: words.directions,
      },
      {
        command: "display",
        when: { all: ["carrying", { not: "displayed" }] },
        label: words.gift,
        effects: [{ bowl: "display" }],
        reply: words.display,
      },
      {
        command: "sweet",
        when: { all: [{ has: "yakgwa" }, { not: sweet }] },
        label: lines.give,
        effects: [{ take: "yakgwa" }, { remember: "gift" }],
        reply: lines.thanks,
      },
      {
        command: "supper",
        when: canDine,
        label: lines.dinner,
        start: "supper",
        next: supper,
        effects: [
          { advance: 19.25 },
          { remember: "dinner" },
          { if: { has: "tea" }, then: [{ take: "tea" }, { remember: "tea" }] },
        ],
      },
    ],
  },

  father: {
    greetings: [
      { when: { all: [wheel, "carrying"] }, line: lines.market },
      { when: { all: [wheel, "dayAfterCraft"] }, line: words.progress },
    ],
    choices: [
      {
        command: "wheel",
        label: words.wheel,
        when: { all: [wheel, { not: "carrying" }] },
        start: "pottery",
      },
      {
        command: "glaze",
        label: localized((t) => t.glaze(glazeCost)),
        when: {
          all: [
            wheel,
            "carrying",
            { not: "glazed" },
            { not: "displayed" },
            { coins: glazeCost },
          ],
        },
        effects: [{ bowl: "glaze" }],
        reply: words.glazed,
      },
      {
        command: "rest",
        when: { any: [{ not: wheel }, "made"] },
        label: words.rest,
        start: "sleep",
      },
    ],
  },
  merchant: {
    choices: [
      {
        command: "sell",
        when: { all: [{ at: "market" }, "carrying"] },
        label: "sale",
        effects: [{ bowl: "sell" }],
        reply: lines.sale,
      },
      ...stock("market"),
      {
        command: "dusk",
        when: { all: [{ at: "market" }, { before: 18.75 }] },
        label: lines.dusk,
        effects: [{ advance: 18.75 }],
        reply: lines.evening,
      },
    ],
  },
} satisfies Partial<Record<ResidentId, Dialogue<ResidentId>>>;

export const routes: Route<ResidentId>[] = [
  {
    when: {
      all: [
        { memory: "workHint", when: "today" },
        { not: { memory: "paperPaid", when: "today" } },
        { not: { memory: "sorted", when: "today" } },
      ],
    },
    to: "printer",
    guided: true,
  },
  { when: { all: [ate, { not: "carrying" }] }, to: "father" },
  {
    when: {
      any: [
        { has: "yakgwa" },
        { has: "tea" },
        sweet,
        fishToday,
        ...fishGifts.map((g) => g.when),
      ],
    },
    to: "mother",
  },
  {
    when: { any: ["carrying", { all: [{ coins: 1 }, { not: ate }] }] },
    to: "merchant",
  },
  { when: { any: [{ memory: "invited" }, "made"] }, to: "father" },
  { to: "mother" },
];
