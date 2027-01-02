import { words } from "../locales/story/kiln.ts";
import { wheel } from "./pottery.ts";
import { craft } from "./inventory.ts";
import type { Save } from "./story.ts";

export function potteryLesson() {
  let session: ReturnType<typeof wheel> | undefined;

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
    start() {
      session = wheel();
    },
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
