import { words } from "../content/kiln.ts";
import { wheel } from "./pottery.ts";
import type { Line } from "./story.ts";
import {
  glazeCost,
  price,
  emptyWorkshop,
  craft,
  useBowl,
  type Workshop,
  type Transfer,
} from "./workshop.ts";
export type Choice = {
  label: Line;
  command: "invite" | "wheel" | "rest" | Transfer;
};
function kilnDialogue(
  state: Workshop,
  person: string,
  atWheel: boolean,
  today: number,
) {
  const choices: Choice[] = [];
  let greeting: Line | undefined;
  const bowl = state.carried;
  if (person === "mother") {
    if (!state.made) {
      choices.push({ label: words.invitation, command: "invite" });
    }
    if (bowl && !state.displayed) {
      choices.push({ label: words.gift, command: "display" });
    }
    if (state.displayed) {
      greeting = words.memory;
    }
  }
  if (person === "father") {
    if (state.firstDay && today === state.firstDay + 1 && atWheel) {
      greeting = words.progress;
    }
    if (atWheel && !bowl) {
      choices.push({ label: words.wheel, command: "wheel" });
    }
    if (bowl) {
      const amount = String(price(bowl));
      choices.push({
        label: {
          en: "Sell for " + amount + " coins",
          ko: amount + "문에 팔기",
        },
        command: "sell",
      });
      if (!bowl.glazed && state.coins >= glazeCost && !state.displayed) {
        choices.push({
          label: {
            en: "Jade glaze · " + String(glazeCost) + " coins",
            ko: "비취빛 유약 · " + String(glazeCost) + "문",
          },
          command: "glaze",
        });
      }
    }
    if (!atWheel || state.made) {
      choices.push({ label: words.rest, command: "rest" });
    }
  }
  return { choices, greeting };
}

// Conversation choices are derived from current ownership and location.
// Only a finished piece changes inventory. Leaving the wheel discards wet clay.
export function kilnChapter(state: Workshop = emptyWorkshop()) {
  let session: ReturnType<typeof wheel> | undefined;
  function choose(
    command: Exclude<Choice["command"], "rest">,
  ): Line | undefined {
    switch (command) {
      case "wheel":
        session = wheel();
        return undefined;
      case "invite":
        state.invited = true;
        return words.directions;
      case "sell":
      case "display":
      case "glaze":
        if (!state.carried || !useBowl(state, state.carried.id, command)) {
          return undefined;
        }
        return {
          sell: words.sold,
          display: words.display,
          glaze: words.glazed,
        }[command];
    }
  }
  function press(offset: number, today: number): Line | undefined {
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
    craft(state, result, today);
    return state.displayed ? words.repeat : words.finish;
  }
  return {
    choose,
    press,
    dialogue(person: string, atWheel: boolean, today: number) {
      return kilnDialogue(state, person, atWheel, today);
    },
    cancel() {
      session = undefined;
    },
    get session():
      Pick<ReturnType<typeof wheel>, "marks" | "stage"> | undefined {
      return session;
    },
    get state(): Readonly<Workshop> {
      return state;
    },
    get destination() {
      if (state.carried && !state.displayed) {
        return "mother";
      }
      return state.invited || state.made ? "father" : "mother";
    },
    save() {
      return state.invited || state.made ? state : undefined;
    },
  };
}
