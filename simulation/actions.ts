import type { Parcel } from "../content/errands.ts";
import { accept, deliver } from "./deliveries.ts";
import {
  activities,
  products,
  type Activity,
  type Good,
  type Memory,
} from "../content/catalog.ts";
import {
  buy,
  earn,
  consume,
  price,
  useBowl,
  type Transfer,
} from "./inventory.ts";
import { day, minutesPerDay, type Line, type Save } from "./story.ts";

export type Condition =
  | "onDelivery"
  | { parcel: Parcel }
  | "made"
  | "carrying"
  | "displayed"
  | "glazed"
  | "dayAfterCraft"
  | { has: Good }
  | { coins: number }
  | { at: Activity }
  | { before: number }
  | { memory: Memory; when?: "today" | "yesterday" }
  | { not: Condition }
  | { any: readonly Condition[] }
  | { all: readonly Condition[] };
export type Effect =
  | { accept: Parcel }
  | { deliver: Parcel }
  | { elapse: number }
  | { earn: number }
  | { remember: Memory }
  | { forget: Memory }
  | { take: Good }
  | { grant: Good }
  | { buy: Good }
  | { bowl: Transfer }
  | { advance: number }
  | { if: Condition; then: readonly Effect[] };
export type Route<Id extends string = string> = {
  to: Id;
  when?: Condition;
  guided?: boolean;
};
export type Option<Id extends string = string> = {
  command: string;
  label: Line | "sale";
  kind?: "topic" | "gift" | "product";
  requires?: Condition;
  when?: Condition;
  effects?: readonly Effect[];
  reply?: Line;
  next?: Dialogue<Id>;
  start?: "pottery" | "sleep" | "supper";
};
export type Dialogue<Id extends string = string> = {
  speaker?: Id;
  greetings?: readonly { when?: Condition; line: Line }[];
  choices?: readonly Option<Id>[];
};
export type Context = {
  resident?: string;
  state: Save;
  activity?: Activity | undefined;
};

export function matches(ctx: Context, test?: Condition): boolean {
  const { inventory: bag, memories, minutes } = ctx.state;
  if (test === undefined) {
    return true;
  }
  if (typeof test === "string") {
    switch (test) {
      case "onDelivery":
        return ctx.state.parcel !== undefined;
      case "made":
        return bag.made > 0;
      case "carrying":
        return Boolean(bag.carried);
      case "displayed":
        return Boolean(bag.displayed);
      case "glazed":
        return Boolean(bag.carried?.glazed);
      case "dayAfterCraft":
        return bag.firstDay > 0 && bag.firstDay + 1 === day(minutes);
    }
  }
  if ("parcel" in test) {
    return ctx.state.parcel === test.parcel;
  }
  if ("at" in test) {
    return ctx.activity === test.at;
  }
  if ("before" in test) {
    return minutes % minutesPerDay < test.before * 60;
  }
  if ("coins" in test) {
    return bag.coins >= test.coins;
  }
  if ("has" in test) {
    return Boolean(bag.goods[test.has]);
  }
  if ("memory" in test) {
    const date = memories[test.memory];
    if (date === undefined) {
      return false;
    }
    if (!test.when) {
      return true;
    }

    return date === day(minutes) - (test.when === "yesterday" ? 1 : 0);
  }
  if ("not" in test) {
    return !matches(ctx, test.not);
  }
  if ("any" in test) {
    return test.any.some((c) => matches(ctx, c));
  }

  return test.all.every((c) => matches(ctx, c));
}

// Apply to a private draft so a failed transfer cannot spend money or
// advance the clock. No state is copied while exploring the dialogue.
export function applyEffects(ctx: Context, effects: readonly Effect[]) {
  const draft = structuredClone(ctx.state);

  function run(effect: Effect): boolean {
    const bag = draft.inventory;
    if ("if" in effect) {
      return (
        !matches({ ...ctx, state: draft }, effect.if) || effect.then.every(run)
      );
    }
    if ("earn" in effect) {
      return earn(bag, effect.earn);
    }
    if ("elapse" in effect) {
      if (
        !Number.isSafeInteger(effect.elapse) ||
        effect.elapse < 1 ||
        effect.elapse >= minutesPerDay
      ) {
        return false;
      }

      draft.minutes += effect.elapse;

      return true;
    }
    if ("accept" in effect) {
      return accept(draft, ctx.resident, effect.accept);
    }
    if ("deliver" in effect) {
      return deliver(draft, ctx.resident, effect.deliver);
    }
    if ("buy" in effect) {
      return buy(bag, effect.buy);
    }
    if ("take" in effect) {
      return consume(bag, effect.take);
    }
    if ("grant" in effect) {
      if (bag.goods[effect.grant] === true) {
        return false;
      }

      bag.goods[effect.grant] = true;

      return true;
    }
    if ("bowl" in effect) {
      return Boolean(bag.carried && useBowl(bag, bag.carried.id, effect.bowl));
    }
    if ("advance" in effect) {
      if (!(effect.advance >= 0 && effect.advance < 24)) {
        return false;
      }

      const start = (day(draft.minutes) - 1) * minutesPerDay;
      draft.minutes = Math.max(draft.minutes, start + effect.advance * 60);

      return true;
    }
    if ("forget" in effect) {
      draft.memories[effect.forget] = undefined;

      return true;
    }

    draft.memories[effect.remember] = day(draft.minutes);

    return true;
  }

  return effects.every(run) ? draft : undefined;
}

export function saleLabel(state: Save): Line {
  const amount = String(
    state.inventory.carried ? price(state.inventory.carried) : 0,
  );

  return { en: "Sell for " + amount + " coins", ko: amount + "문에 팔기" };
}

type Shop = {
  [Id in Activity]: "stock" extends keyof (typeof activities)[Id] ? Id : never;
}[Activity];
export function stock(at: Shop) {
  const activity = activities[at];

  return activity.stock.map((item) => {
    const { name, price: cost, receipt } = products[item];

    return {
      command: "buy-" + item,
      label: {
        en:
          "Buy " +
          name.en +
          " · " +
          String(cost) +
          (cost === 1 ? " coin" : " coins"),
        ko: name.ko + " 사기 · " + String(cost) + "문",
      },
      when: { all: [{ at }, { not: { has: item } }] },
      kind: "product",
      requires: { coins: cost },
      effects: [{ buy: item }],
      reply: receipt,
    } satisfies Option;
  });
}
