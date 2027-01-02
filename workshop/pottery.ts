import { quality, type Wheel } from "../simulation/pottery";
import { words } from "../locales/story/kiln";
import { workshopText as labels } from "../locales/story/workshop";
import type { Language } from "../locales";
import { formats } from "../locales/format";
import type { Activity } from "./paint";
import { studio, wheelView } from "./wheel-view";

export type Lesson = { readonly session: Wheel | undefined; fire(): void };
export function pottery(
  lang: Language,
  clay: Wheel,
  save: () => void,
  finish?: () => void,
  help?: string,
): Activity {
  const view = wheelView();
  let angle = 0;
  let done = false;

  return {
    heading: () => labels.pottery[lang],
    progress: () => "",
    hint: () =>
      clay.danger ? labels.danger[lang] : (help ?? words.lesson[lang]),
    result() {
      if (clay.failed) {
        return labels.collapsed[lang];
      }

      return done
        ? formats[lang].progress(quality(clay.profile), 100)
        : undefined;
    },
    down: (p) => {
      clay.down(p);
    },
    move: clay.move,
    up(p) {
      clay.up(p);
      if (clay.failed && finish) {
        finish();

        return;
      }

      save();
    },
    cancel: clay.cancel,
    tick(dt) {
      angle += dt * 1.5;
    },
    backdrop: studio,
    render(renderer, background, scale) {
      view.render(renderer, background, scale, clay.profile, angle);
    },
    dispose: () => {
      view.dispose();
    },
    actions: {
      ready: () => clay.ready,
      reset() {
        clay.reset();
        save();
      },

      finish() {
        if (clay.ready) {
          done = true;
          finish?.();
        }
      },
    },
  };
}
