import { words } from "../locales/story/kiln.ts";
import { wheel, type Wheel } from "./pottery.ts";
import { craft } from "./inventory.ts";
import type { Save } from "./story.ts";

export function potteryLesson() {
  let session: Wheel | undefined;

  return {
    start() {
      session = wheel();
    },

    fire(state: Save, today: number) {
      if (!session) {
        return undefined;
      }
      if (session.failed) {
        session = undefined;

        return words.again;
      }
      if (!session.ready || !craft(state.inventory, session.profile, today)) {
        return undefined;
      }

      session = undefined;

      return state.inventory.displayed ? words.repeat : words.finish;
    },

    cancel() {
      session = undefined;
    },

    get session() {
      return session;
    },
  };
}
