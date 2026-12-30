import { words } from "../content/kiln.ts";
import { lines } from "../content/market.ts";
import { wheel } from "./pottery.ts";
import { craft, glazeCost, useBowl } from "./inventory.ts";
import type { Menu, Context } from "./actions.ts";
import type { Save } from "./story.ts";

export function potteryLesson() {
  let session: ReturnType<typeof wheel> | undefined;
  function offer({ state, person, activity, today }: Context, menu: Menu) {
    const bag = state.inventory;
    const bowl = bag.carried;
    if (person === "mother") {
      if (!bag.made) {
        menu.actions.push({
          label: words.invitation,
          command: "invite",
          run() {
            state.memories.invited = true;
            return words.directions;
          },
        });
      }
      if (bowl && !bag.displayed) {
        menu.actions.push({
          label: words.gift,
          command: "display",
          run: () =>
            useBowl(bag, bowl.id, "display") ? words.display : undefined,
        });
      }
      if (bag.displayed) {
        menu.greeting = words.memory;
      }
    }
    if (activity !== "pottery") {
      return;
    }
    if (bag.firstDay && today === bag.firstDay + 1) {
      menu.greeting = words.progress;
    }
    if (!bowl) {
      menu.actions.push({
        label: words.wheel,
        command: "wheel",
        run() {
          session = wheel();
          return undefined;
        },
      });
      return;
    }
    menu.greeting = lines.market;
    if (!bowl.glazed && bag.coins >= glazeCost && !bag.displayed) {
      menu.actions.push({
        label: {
          en: "Jade glaze · " + String(glazeCost) + " coins",
          ko: "비취빛 유약 · " + String(glazeCost) + "문",
        },
        command: "glaze",
        run: () => (useBowl(bag, bowl.id, "glaze") ? words.glazed : undefined),
      });
    }
  }
  function press(offset: number, state: Save, today: number) {
    if (!session) {
      return undefined;
    }
    session.press(offset);
    if (session.failed) {
      session = undefined;
      return words.again;
    }
    const result = session.result;
    if (!result) {
      return undefined;
    }
    session = undefined;
    craft(state.inventory, result, today);
    return state.inventory.displayed ? words.repeat : words.finish;
  }
  return {
    offer,
    press,
    cancel() {
      session = undefined;
    },
    get session():
      Pick<ReturnType<typeof wheel>, "marks" | "stage"> | undefined {
      return session;
    },
  };
}
