import { initialLook } from "../appearance.ts";
import type { Resident } from "../simulation/story.ts";
import type { Dialogue, Option } from "../simulation/actions.ts";
import type { ResidentId } from "./village.ts";
import { deliveries, parcels } from "./errands.ts";
import { places } from "./places.ts";

const paperTalk = {
  en: "My little sister is learning to write across the river. I make her paper here.",
  ko: "동생이 강 건너 서당에서 글을 배워. 종이는 내가 여기서 떠 주지.",
};
const schoolTalk = {
  en: "Can you hear them reading? Even the sparrows know those verses by now.",
  ko: "글 읽는 소리 들리니? 이젠 참새들도 다 외웠겠구나.",
};
export const printer = {
  id: "printer" as const,
  name: { en: "Yeon", ko: "연이" },
  look: {
    ...initialLook,
    jacket: "pine",
    skirt: "hemp",
    hair: "twin",
    pin: "daenggi",
    jacketPattern: "bands",
  },
  topics: [],
  schedule: [
    { hour: 0, place: places.eastGate, greeting: paperTalk },
    { hour: 7, place: places.paper, greeting: paperTalk, activity: "paper" },
    { hour: 18, place: places.eastGate, greeting: paperTalk },
  ],
} satisfies Resident;
export const teacher = {
  id: "teacher" as const,
  name: { en: "Yun", ko: "윤 훈장" },
  look: {
    ...initialLook,
    cut: "pants",
    pants: "ivory",
    hair: "sangtu",
    hat: "gat",
    pin: "none",
    jacket: "indigo",
    cheeks: "bare",
  },
  topics: [
    {
      ask: { en: "What do you teach?", ko: "무얼 가르치세요?" },
      answer: {
        en: "We begin with the Thousand Character Classic. A thousand different characters, in lines of four.",
        ko: "천자문부터 읽는단다. 서로 다른 천 글자를 넉 자씩 엮었지.",
      },
    },
  ],
  schedule: [
    { hour: 0, place: places.study, greeting: schoolTalk },
    {
      hour: 6,
      place: places.school,
      greeting: schoolTalk,
      activity: "teaching",
    },
    { hour: 19, place: places.study, greeting: schoolTalk },
  ],
} satisfies Resident;

function errands(id: ResidentId): Option<ResidentId>[] {
  const options: Option<ResidentId>[] = [];
  for (const key of parcels) {
    const job = deliveries[key];
    if (job.to === id) {
      options.unshift({
        command: "deliver-" + key,
        when: { parcel: key },
        label: {
          en:
            "Deliver " +
            job.name.en.toLowerCase() +
            " · +" +
            String(job.pay) +
            " coins",
          ko: job.name.ko + " 전하기 · +" + String(job.pay) + "문",
        },
        effects: [{ deliver: key }],
        reply: job.received,
      });
    }
    if (job.from === id) {
      options.push({
        command: "carry-" + key,
        when: {
          all: [
            { not: "onDelivery" },
            { not: { memory: job.completed, when: "today" } },
          ],
        },
        label: {
          en:
            "Carry " +
            job.name.en.toLowerCase() +
            " · " +
            String(job.pay) +
            " coins",
          ko: job.name.ko + " 배달 맡기 · " + String(job.pay) + "문",
        },
        effects: [{ accept: key }],
        reply: job.accept,
      });
    }
  }

  return options;
}

export const printerStory: Dialogue<ResidentId> = {
  choices: [
    ...errands("printer"),
    {
      command: "sort",
      when: {
        all: [
          { at: "paper" },
          { before: 17 },
          { not: { memory: "sorted", when: "today" } },
        ],
      },
      label: {
        en: "Sort paper · 1 hour · +2 coins",
        ko: "한지 고르기 · 한 시간 · +2문",
      },
      effects: [{ elapse: 60 }, { earn: 2 }, { remember: "sorted" }],
      reply: {
        en: "Hold a sheet up to the light and see the long fibres? The even ones are for the school.",
        ko: "햇빛에 비추면 긴 섬유가 보이지? 결이 고른 건 서당에 보낼 거야.",
      },
    },
  ],
};
export const teacherStory: Dialogue<ResidentId> = {
  choices: errands("teacher"),
};
