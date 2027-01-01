import type { firstBowl } from "./simulation/opening";
import type { languagePicker } from "./language";
import type { Life } from "./simulation/life";
import type { roadWalk } from "./travel";
import type { createWalker } from "./walk";
import { wheelUI } from "./wheel-ui";
import type { dialogueUI } from "./dialogue-ui";
import { element } from "./element";

export function playOpening(
  chapter: ReturnType<typeof firstBowl>,
  language: ReturnType<typeof languagePicker>,
  life: Life,
  player: ReturnType<typeof createWalker>,
  guide: ReturnType<typeof roadWalk>,
  dialogue: ReturnType<typeof dialogueUI>,
  save: () => void,
  clear: () => void,
  finish: () => void,
) {
  const box = element("#conversation", HTMLDialogElement);
  const responses = element("#responses", HTMLElement);
  const prompt = element("#destination", HTMLButtonElement);
  const next = element("#advance", HTMLButtonElement);
  const skip = element("#skip", HTMLButtonElement);
  const wheel = wheelUI(
    {
      get session() {
        return chapter.session;
      },

      press(offset) {
        chapter.press(offset);
        if (chapter.session) {
          save();
        }
      },
    },
    element("#wheel", HTMLElement),
    advance,
  );
  const lang = language.current;
  const ui = language.messages.ui;
  let update = () => {};

  function advance() {
    chapter.advance();
    show();
  }

  function show() {
    clear();
    guide.stop();
    dialogue.cancel();
    box.close();
    responses.replaceChildren();
    update = () => {};
    const beat = chapter.current;
    if (!beat) {
      document.removeEventListener("keydown", interact);
      prompt.onclick = null;
      next.onclick = null;
      skip.onclick = null;
      finish();

      return;
    }

    save();
    if (beat.kind === "card") {
      document.body.dataset["screen"] = "card";
      element("#passage strong", HTMLElement).textContent = beat.heading[lang];
      element("#passage div", HTMLElement).textContent = beat.text[lang];
      next.textContent = beat.action[lang];
      next.onclick = advance;
      skip.hidden = beat.id !== "spring";
      next.focus();

      return;
    }

    const id = beat.kind === "walk" ? beat.to : beat.speaker;
    const actor = life.actors.find((a) => a.person.id === id);
    if (!actor) {
      throw new Error("Unknown actor " + id);
    }

    const name = actor.person.name[lang];
    if (beat.kind === "walk") {
      document.body.dataset["screen"] = "walk";
      const near = () =>
        Math.hypot(actor.pose.x - player.x, actor.pose.z - player.z) < 2.6;
      update = () => {
        const label = near()
          ? ui.speakTo + " · " + name
          : beat.action[lang] + " ›";
        if (prompt.textContent !== label) {
          prompt.textContent = label;
        }
      };

      update();
      prompt.onclick = () => {
        if (near()) {
          player.facing = Math.atan2(
            actor.pose.x - player.x,
            actor.pose.z - player.z,
          );
          advance();
        } else {
          guide.start(actor.pose);
        }
      };

      return;
    }

    document.body.dataset["screen"] = "line";
    element("#speaker", HTMLElement).textContent = name;
    box.showModal();
    dialogue.show(beat.text[lang], beat.kind === "wheel");
    if (beat.kind === "wheel") {
      wheel.start(lang);
    } else {
      const button = document.createElement("button");
      button.textContent = ui.advance;
      button.id = "next-line";
      button.onclick = advance;
      responses.append(button);
      dialogue.focus();
    }

    const leave = document.createElement("button");
    leave.className = "leave";
    leave.textContent = ui.returnTitle;
    leave.onclick = () => {
      element("#menu", HTMLButtonElement).click();
    };

    responses.append(leave);
  }

  function interact(event: KeyboardEvent) {
    if (
      event.code === "KeyE" &&
      !event.repeat &&
      chapter.current?.kind === "walk"
    ) {
      prompt.click();
    }
  }

  box.oncancel = (e) => {
    e.preventDefault();
  };

  skip.onclick = () => {
    chapter.skip();
    show();
  };

  document.addEventListener("keydown", interact);
  show();

  return () => {
    update();
  };
}
