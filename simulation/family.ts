import { lines } from "../content/market.ts";
import { consume } from "./inventory.ts";
import type { Menu, Context } from "./actions.ts";
import type { Save } from "./story.ts";

export const seats = {
  mother: { x: -1.36, z: -2.15, facing: 1.2 },
  father: { x: 1.36, z: -2.15, facing: -1.2 },
  player: { x: 0, z: 0.02, facing: Math.PI },
};

export function familyMeal() {
  let course: "rice" | "tea" | "last" | undefined;
  function offer(
    { state, today, person, hour }: Context,
    menu: Menu,
    advance: (hour: number) => void,
  ) {
    const { inventory: bag, memories } = state;
    if (course) {
      const sweet = memories.gift === today;
      const tea = memories.tea === today;
      if (course === "rice") {
        menu.greeting = lines.rice;
        menu.actions.push({
          label: tea ? lines.pour : lines.pass,
          command: "pass",
          run() {
            course = "tea";
            return undefined;
          },
        });
      } else if (course === "tea") {
        menu.greeting = tea ? lines.toast : lines.father;
        menu.actions.push({
          label: sweet ? lines.share : lines.last,
          command: "share",
          run() {
            course = "last";
            return undefined;
          },
        });
      } else {
        menu.greeting = sweet ? lines.sweetEnd : lines.end;
      }
      return;
    }
    if (person !== "mother") {
      return;
    }
    if (memories.gift > 0 && memories.gift + 1 === today) {
      menu.greeting = lines.morning;
    }
    if (bag.goods.yakgwa && memories.gift !== today) {
      menu.actions.push({
        label: lines.give,
        command: "sweet",
        run() {
          if (!consume(bag, "yakgwa")) {
            return undefined;
          }
          memories.gift = today;
          return lines.thanks;
        },
      });
    }
    if (
      memories.dinner !== today &&
      (hour >= 17 || bag.made || memories.gift === today)
    ) {
      menu.actions.push({
        label: lines.dinner,
        command: "supper",
        run() {
          advance(Math.max(19.25, hour));
          memories.dinner = today;
          if (consume(bag, "tea")) {
            memories.tea = today;
          }
          course = "rice";
          return undefined;
        },
      });
    }
  }
  return {
    offer,
    get active() {
      return Boolean(course);
    },
    get speaking() {
      return course === "tea" ? "father" : "mother";
    },
    end() {
      course = undefined;
    },
  };
}

export function destination({ inventory: bag, memories }: Save, today: number) {
  if (memories.dinner === today && !bag.carried) {
    return "father";
  }
  if (bag.goods.yakgwa || bag.goods.tea || memories.gift === today) {
    return "mother";
  }
  if (bag.carried || (bag.coins && memories.dinner !== today)) {
    return "merchant";
  }
  return memories.invited || bag.made ? "father" : "mother";
}
