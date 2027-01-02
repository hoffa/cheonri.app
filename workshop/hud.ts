import { element } from "../element";
import type { Language } from "../locales";
import { workshopText } from "../locales/story/workshop";
import type { Activity } from "./paint";

// Only change the visible labels when a gesture or a turn changes them.
function write(node: HTMLElement, value: string) {
  if (node.textContent !== value) {
    node.textContent = value;
  }
}

export function workshopHud(
  canvas: HTMLCanvasElement,
  close: () => void,
  redraw: () => void,
) {
  const back = element("#workshop-back", HTMLButtonElement);
  const title = element("#workshop-title", HTMLElement);
  const progress = element("#workshop-progress", HTMLElement);
  const hint = element("#workshop-hint", HTMLElement);
  const actions = element("#workshop-actions", HTMLElement);
  const reset = element("#workshop-reset", HTMLButtonElement);
  const finish = element("#workshop-finish", HTMLButtonElement);
  let current: Activity | undefined;
  reset.onclick = () => {
    current?.actions?.reset();
    redraw();
  };

  finish.onclick = () => {
    current?.actions?.finish();
    redraw();
  };

  back.onclick = close;

  function update(game: Activity, lang: Language) {
    current = game;
    const result = game.result();
    const visible = game.actions !== undefined && result === undefined;
    if (actions.hidden === visible) {
      actions.hidden = !visible;
    }
    if (game.actions) {
      const ready = game.actions.ready();
      if (finish.disabled === ready) {
        finish.disabled = !ready;
      }
    }

    write(title, game.heading());
    write(progress, game.progress());
    write(
      hint,
      result === undefined
        ? game.hint()
        : result + "  ·  " + workshopText.again[lang],
    );
  }

  return {
    update,
    show(game: Activity, lang: Language) {
      update(game, lang);
      reset.textContent = workshopText.reset[lang];
      finish.textContent = workshopText.fire[lang];
      back.ariaLabel = workshopText.leave[lang];
      document.body.dataset["activity"] = "";
      canvas.removeAttribute("aria-describedby");
      canvas.setAttribute(
        "aria-labelledby",
        "workshop-title workshop-progress workshop-hint",
      );
    },

    hide() {
      current = undefined;
      delete document.body.dataset["activity"];
      canvas.removeAttribute("aria-labelledby");
      canvas.setAttribute("aria-describedby", "hint");
    },
  };
}
