import { readWorkshop, type Workshop } from "./workshop.ts";
import type { Appearance } from "../appearance.ts";
import type { Language } from "../locales/index.ts";
import type { Direction } from "../walk.ts";

export type Line = Record<Language, string>;
export type Place = Direction & { name: Line; facing: number };
export type Gift = { id: string; name: Line; wear: Partial<Appearance> };
export type Visit = {
  activity?: "pottery";
  hour: number;
  place: Place;
  greeting: Line;
};
export type Resident = {
  id: string;
  name: Line;
  look: Appearance;
  schedule: readonly [Visit, ...Visit[]];
  topics: readonly { ask: Line; answer: Line }[];
  gift?: {
    item: Gift;
    thanks: Line;
    today: Line;
    later: Line;
    affection: number;
  };
};
export type Village = {
  residents: readonly Resident[];
  inventory: readonly Gift[];
};
export type GiftGiven = { type: "gift"; to: string; item: string; day: number };
export type Save = {
  minutes: number;
  events: GiftGiven[];
  workshop?: Workshop;
};
export const startTime = 8 * 60;
export const minutesPerDay = 1440;
export function day(minutes: number) {
  return Math.floor(minutes / minutesPerDay) + 1;
}
export function visitAt(person: Resident, minutes: number) {
  const hour = (minutes % minutesPerDay) / 60;
  let visit = person.schedule[0];
  for (const next of person.schedule) {
    if (next.hour <= hour) {
      visit = next;
    }
  }
  return visit;
}
export function decodeStory(raw: string | null, village: Village): Save {
  const fresh = { minutes: startTime, events: [] };
  if (!raw) {
    return fresh;
  }
  try {
    const data: unknown = JSON.parse(raw);
    if (
      !data ||
      typeof data !== "object" ||
      !("minutes" in data) ||
      typeof data.minutes !== "number" ||
      !Number.isFinite(data.minutes) ||
      data.minutes < 0 ||
      !("events" in data) ||
      !Array.isArray(data.events)
    ) {
      return fresh;
    }
    const events: GiftGiven[] = [];
    for (const value of data.events as unknown[]) {
      if (
        !value ||
        typeof value !== "object" ||
        !("type" in value) ||
        value.type !== "gift" ||
        !("to" in value) ||
        !("item" in value) ||
        !("day" in value) ||
        typeof value.day !== "number" ||
        !Number.isInteger(value.day) ||
        value.day < 1 ||
        value.day > day(data.minutes)
      ) {
        continue;
      }
      const person = village.residents.find((p) => p.id === value.to);
      const item = village.inventory.find((i) => i.id === value.item);
      if (
        person &&
        item &&
        person.gift?.item.id === item.id &&
        !events.some((e) => e.item === item.id)
      ) {
        events.push({
          type: "gift",
          to: person.id,
          item: item.id,
          day: value.day,
        });
      }
    }
    const save: Save = { minutes: data.minutes, events };
    if ("workshop" in data) {
      save.workshop = readWorkshop(data.workshop, day(data.minutes));
    }
    return save;
  } catch {
    return fresh;
  }
}
