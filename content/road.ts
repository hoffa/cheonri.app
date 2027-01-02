import { localized } from "../locales/format.ts";
import { roadText } from "../locales/story/road.ts";
import { initialLook } from "../appearance.ts";
import type { Resident } from "../simulation/story.ts";
import type { Dialogue, Option } from "../simulation/actions.ts";
import type { ResidentId } from "./village.ts";
import { deliveries, parcels } from "./errands.ts";
import { places } from "./places.ts";

export const printer = {
  id: "printer" as const,
  name: roadText.printer,
  look: {
    ...initialLook,
    jacket: "pine",
    skirt: "hemp",
    hair: "jjok",
    pin: "wood",
  },
  topics: [],
  schedule: [
    { hour: 0, place: places.eastGate, greeting: roadText.paperTalk },
    {
      hour: 7,
      place: places.paper,
      greeting: roadText.paperTalk,
      activity: "paper",
    },
    { hour: 18, place: places.eastGate, greeting: roadText.paperTalk },
  ],
} satisfies Resident;
export const teacher = {
  id: "teacher" as const,
  name: roadText.teacher,
  look: {
    ...initialLook,
    cut: "pants",
    pants: "ivory",
    hair: "sangtu",
    hat: "gat",
    shoes: "cloth",
    coat: "cream",
    pin: "none",
    jacket: "indigo",
    cheeks: "bare",
  },
  topics: [
    {
      ask: roadText.askTeach,
      answer: roadText.answerTeach,
    },
  ],
  schedule: [
    { hour: 0, place: places.study, greeting: roadText.schoolTalk },
    {
      hour: 6,
      place: places.school,
      greeting: roadText.schoolTalk,
      activity: "teaching",
    },
    { hour: 19, place: places.study, greeting: roadText.schoolTalk },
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
        label: localized((t, lang) => t.deliver(job.name[lang], job.pay)),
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
        label: localized((t, lang) => t.carry(job.name[lang], job.pay)),
        effects: [{ accept: key }],
        reply: job.accept,
      });
    }
  }

  return options;
}

const sorting = { hours: 1, pay: 2 };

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
      label: localized((t) => t.sortPaper(sorting.hours, sorting.pay)),
      effects: [
        { elapse: sorting.hours * 60 },
        { earn: sorting.pay },
        { remember: "sorted" },
      ],
      reply: roadText.sorted,
    },
  ],
};
export const teacherStory: Dialogue<ResidentId> = {
  choices: errands("teacher"),
};
