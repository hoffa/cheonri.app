import type { ResidentId } from "./village.ts";
import { stock } from "../simulation/actions.ts";
import { initialLook } from "../appearance.ts";
import type { Resident } from "../simulation/story.ts";
import type { Dialogue, Option, Condition } from "../simulation/actions.ts";
import { places } from "./places.ts";
import { fish, fishIds } from "./fish.ts";

const closed = {
  en: "I mend my nets at dusk. Come to the pond after six in the morning.",
  ko: "해 질 무렵엔 그물을 손본단다. 아침 여섯 시가 지나면 연못가로 오렴.",
};
export const fisherman = {
  id: "fisherman" as const,
  name: { en: "Dalsu", ko: "달수" },
  look: {
    ...initialLook,
    cut: "pants",
    hair: "sangtu",
    pin: "none",
    hat: "satgat",
    jacket: "indigo",
    pants: "hemp",
    skin: "amber",
    cheeks: "bare",
    eyes: "happy",
  },
  schedule: [
    { hour: 0, place: places.fisherHome, greeting: closed },
    {
      hour: 6,
      place: places.landing,
      activity: "fishStall",
      greeting: {
        en: "A little carp’s caught in the mesh. Hold this end for me?",
        ko: "그물코에 붕어 한 마리가 걸렸구나. 이쪽 좀 잡아 줄래?",
      },
    },
    { hour: 18, place: places.fisherHome, greeting: closed },
  ],
  topics: [],
} satisfies Resident;
const stall = { at: "fishStall" } as const;
export const fisherStory: Dialogue<ResidentId> = {
  greetings: [
    {
      when: { all: [stall, { memory: "released" }] },
      line: {
        en: "See that flash of gold in the reeds? I think your little friend came back.",
        ko: "갈대 사이로 금빛이 반짝이지? 네가 놓아준 녀석이 돌아왔나 보다.",
      },
    },
    {
      when: { all: [stall, { memory: "net" }] },
      line: {
        en: "Thanks for your help with the net. I’ve brought a fresh catch from the river.",
        ko: "그물 풀어 줘서 고맙다. 오늘은 강에서 갓 잡은 놈들을 가져왔단다.",
      },
    },
  ],
  choices: [
    ...stock("fishStall"),
    {
      command: "net",
      label: { en: "Help untangle the net", ko: "그물 풀어 드리기" },
      when: { all: [stall, { not: { memory: "net" } }] },
      next: {
        greetings: [
          {
            line: {
              en: "There we are. Still kicking! Take it home for supper, or shall we let it swim?",
              ko: "풀렸다. 아직 팔팔하네! 저녁거리로 가져갈 테냐, 놓아줄 테냐?",
            },
          },
        ],
        choices: [
          {
            command: "keep",
            when: { not: { has: "crucian" } },
            label: { en: "Take it home", ko: "집에 가져가기" },
            effects: [{ grant: "crucian" }, { remember: "net" }],
            reply: {
              en: "Here, take my basket. Give your mother my regards.",
              ko: "자, 내 바구니에 담아 가렴. 어머니께 안부 전해 드리고.",
            },
          },
          {
            command: "release",
            label: { en: "Let it swim away", ko: "물에 놓아주기" },
            effects: [{ remember: "net" }, { remember: "released" }],
            reply: {
              en: "Straight into the reeds! Clever little thing.",
              ko: "곧장 갈대밭으로 숨네! 영리한 녀석.",
            },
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
    label: {
      en: "Give Mother the " + fish[item].name.en.toLowerCase(),
      ko: "어머니께 " + fish[item].name.ko + " 드리기",
    },
    effects: [{ take: item }, { remember: "fishGift" }],
    reply: {
      en: "Just enough for the three of us. Fetch me a radish from the garden.",
      ko: "세 식구가 먹기에 딱 좋구나. 텃밭에서 무 하나 뽑아 오렴.",
    },
  }),
);
