import { collapseLimit, quality, type Profile } from "./pottery.ts";

export type Bowl = { id: number; profile: Profile; glazed: boolean };
export type Workshop = {
  invited: boolean;
  made: number;
  coins: number;
  firstDay: number;
  carried?: Bowl;
  displayed?: Bowl;
};
export function emptyWorkshop(): Workshop {
  return { invited: false, made: 0, coins: 0, firstDay: 0 };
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
    !value ||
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
  const [a, b, c] = value.profile as unknown[];
  if (validMark(a) && validMark(b) && validMark(c)) {
    return { id: value.id, profile: [a, b, c], glazed: value.glazed };
  }
  return undefined;
}
export function readWorkshop(value: unknown, today: number): Workshop {
  const result = emptyWorkshop();
  if (!value || typeof value !== "object") {
    return result;
  }
  result.invited = "invited" in value && value.invited === true;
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
  const sold =
    result.made -
    Number(Boolean(result.displayed)) -
    Number(Boolean(result.carried));
  if (
    "coins" in value &&
    typeof value.coins === "number" &&
    Number.isSafeInteger(value.coins) &&
    value.coins >= 0 &&
    value.coins <= sold * 6
  ) {
    result.coins = value.coins;
  }
  return result;
}
export function craft(state: Workshop, profile: Profile, today: number) {
  if (state.carried || !profile.every(validMark)) {
    return false;
  }
  state.firstDay ||= today;
  state.carried = { id: ++state.made, profile, glazed: false };
  return true;
}
export type Transfer = "sell" | "display" | "glaze";
export function useBowl(state: Workshop, id: number, action: Transfer) {
  const bowl = state.carried;
  if (!bowl || bowl.id !== id) {
    return false;
  }
  switch (action) {
    case "glaze":
      if (state.coins < glazeCost || bowl.glazed) {
        return false;
      }
      state.coins -= glazeCost;
      bowl.glazed = true;
      return true;
    case "display":
      if (state.displayed) {
        return false;
      }
      state.displayed = bowl;
      break;
    case "sell":
      state.coins += price(bowl);
      break;
  }
  delete state.carried;
  return true;
}
