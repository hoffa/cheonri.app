import { parcels, type Parcel } from "../content/errands.ts";
import {
  memories as memoryKeys,
  type Memory,
  type Activity,
} from "../content/catalog.ts";
import type { Dialogue, Route } from "./actions.ts";
import { emptyInventory, readInventory, type Inventory } from "./inventory.ts";
import type { Appearance } from "../appearance.ts";
import type { Language } from "../locales/index.ts";
import type { Direction } from "../walk.ts";

export type Line = Record<Language, string>;
export type Place = Direction & { name: Line; facing: number };
export type Gift = { id: string; name: Line; wear: Partial<Appearance> };
export type Visit = {
  activity?: Activity;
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
  keepsakes: readonly Gift[];
  dialogues: Readonly<Partial<Record<string, Dialogue>>>;
  routes: readonly Route[];
};
export type GiftGiven = { type: "gift"; to: string; item: string; day: number };
export type Memories = Partial<Record<Memory, number | undefined>>;
export type Save = {
  parcel?: Parcel;
  minutes: number;
  events: GiftGiven[];
  inventory: Inventory;
  memories: Memories;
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
  const fresh: Save = {
    minutes: startTime,
    events: [],
    inventory: emptyInventory(),
    memories: {},
  };
  if (raw === null) {
    return fresh;
  }

  try {
    const data: unknown = JSON.parse(raw);
    if (
      data === null ||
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
    const entries: unknown[] = data.events;
    for (const value of entries) {
      if (
        value === null ||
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
      const item = village.keepsakes.find((i) => i.id === value.item);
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

    const today = day(data.minutes);
    const memories: Memories = {};
    if (
      "memories" in data &&
      data.memories !== null &&
      typeof data.memories === "object"
    ) {
      const source = data.memories;

      for (const key of memoryKeys) {
        const value: unknown = Reflect.get(source, key);
        if (
          typeof value === "number" &&
          Number.isInteger(value) &&
          value >= 1 &&
          value <= today
        ) {
          memories[key] = value;
        }
      }
    }

    const parcel =
      "parcel" in data ? parcels.find((key) => key === data.parcel) : undefined;

    return {
      ...(parcel === undefined ? {} : { parcel }),
      minutes: data.minutes,
      events,
      memories,
      inventory: readInventory(
        "inventory" in data ? data.inventory : null,
        today,
      ),
    };
  } catch {
    return fresh;
  }
}
