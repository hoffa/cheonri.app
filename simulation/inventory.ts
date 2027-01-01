import { goods, products, type Good } from "../content/catalog.ts";
import { collapseLimit, quality, type Profile } from "./pottery.ts";

type Goods = Partial<Record<Good, boolean>>;
export function earn(bag: Inventory, amount: number) {
  if (
    !Number.isSafeInteger(amount) ||
    amount <= 0 ||
    !Number.isSafeInteger(bag.coins + amount)
  ) {
    return false;
  }

  bag.coins += amount;

  return true;
}

export function spend(bag: Inventory, amount: number) {
  if (!Number.isSafeInteger(amount) || amount < 0 || bag.coins < amount) {
    return false;
  }

  bag.coins -= amount;

  return true;
}

export function buy(bag: Inventory, item: Good) {
  if (bag.goods[item] === true || !spend(bag, products[item].price)) {
    return false;
  }

  bag.goods[item] = true;

  return true;
}

export function consume(bag: Inventory, item: Good) {
  if (bag.goods[item] !== true) {
    return false;
  }

  bag.goods[item] = false;

  return true;
}

export type Bowl = { id: number; profile: Profile; glazed: boolean };
export type Inventory = {
  goods: Goods;
  made: number;
  coins: number;
  firstDay: number;
  carried?: Bowl;
  displayed?: Bowl;
};
export function emptyInventory(): Inventory {
  return { goods: {}, made: 0, coins: 0, firstDay: 0 };
}

export const glazeCost = 2;
export function price(bowl: Bowl) {
  return 1 + Math.floor(quality(bowl.profile) / 20);
}

function validMark(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    Math.abs(value) <= collapseLimit
  );
}

function readBowl(value: unknown): Bowl | undefined {
  if (
    value === null ||
    typeof value !== "object" ||
    !("id" in value) ||
    typeof value.id !== "number" ||
    !Number.isSafeInteger(value.id) ||
    value.id < 1 ||
    !("glazed" in value) ||
    typeof value.glazed !== "boolean" ||
    !("profile" in value) ||
    !Array.isArray(value.profile) ||
    value.profile.length !== 3
  ) {
    return;
  }

  const profile: unknown[] = value.profile;
  const [a, b, c] = profile;
  if (validMark(a) && validMark(b) && validMark(c)) {
    return { id: value.id, profile: [a, b, c], glazed: value.glazed };
  }

  return undefined;
}

export function readInventory(value: unknown, today: number): Inventory {
  const result = emptyInventory();
  if (value === null || typeof value !== "object") {
    return result;
  }

  if (
    "goods" in value &&
    value.goods !== null &&
    typeof value.goods === "object"
  ) {
    for (const item of goods) {
      const owned: unknown = Reflect.get(value.goods, item);
      if (typeof owned === "boolean") {
        result.goods[item] = owned;
      }
    }
  }
  if (
    "coins" in value &&
    typeof value.coins === "number" &&
    Number.isSafeInteger(value.coins) &&
    value.coins >= 0
  ) {
    result.coins = value.coins;
  }
  if (
    !("made" in value) ||
    typeof value.made !== "number" ||
    !Number.isSafeInteger(value.made) ||
    value.made < 1 ||
    !("firstDay" in value) ||
    typeof value.firstDay !== "number" ||
    !Number.isInteger(value.firstDay) ||
    value.firstDay < 1 ||
    value.firstDay > today
  ) {
    return result;
  }

  result.made = value.made;
  result.firstDay = value.firstDay;
  const home = readBowl("displayed" in value ? value.displayed : null);
  const held = readBowl("carried" in value ? value.carried : null);
  if (home && home.id <= result.made) {
    result.displayed = home;
  }
  if (held && held.id === result.made && held.id !== home?.id) {
    result.carried = held;
  }

  return result;
}

export function craft(state: Inventory, profile: Profile, today: number) {
  if (state.carried || !profile.every(validMark)) {
    return false;
  }

  state.firstDay ||= today;
  state.carried = { id: ++state.made, profile, glazed: false };

  return true;
}

export type Transfer = "sell" | "display" | "glaze";
export function useBowl(state: Inventory, id: number, action: Transfer) {
  const bowl = state.carried;
  if (!bowl || bowl.id !== id) {
    return false;
  }

  switch (action) {
    case "glaze":
      if (bowl.glazed || !spend(state, glazeCost)) {
        return false;
      }

      bowl.glazed = true;

      return true;
    case "display":
      if (state.displayed) {
        return false;
      }

      state.displayed = bowl;
      break;
    case "sell":
      if (!earn(state, price(bowl))) {
        return false;
      }

      break;
  }

  delete state.carried;

  return true;
}
