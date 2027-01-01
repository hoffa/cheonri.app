import { typewriter, dialoguePace, delays } from "./dialogue-pace";
import { catalogKeys } from "./keys";
import type { languagePicker } from "./language";
import type { storage } from "./storage";

export function dialogueUI(
  box: HTMLDialogElement,
  responses: HTMLElement,
  language: ReturnType<typeof languagePicker>,
  saves: ReturnType<typeof storage>,
) {
  const speed = box.querySelector<HTMLSelectElement>("#text-speed");
  const line = box.querySelector<HTMLElement>("#line");
  const spoken = box.querySelector<HTMLElement>("#spoken");
  const skip = box.querySelector<HTMLButtonElement>("#reveal");
  if (!speed || !line || !spoken || !skip) {
    throw new Error("Missing dialogue controls");
  }

  const key = "cheonri.textSpeed";
  let pace = dialoguePace(
    saves.load(key),
    matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const writer = typewriter((visible, remaining) => {
    spoken.textContent = visible;
    spoken.dataset["rest"] = remaining;
    const playing = remaining.length > 0;
    if (responses.inert !== playing) {
      responses.inert = playing;
      skip.hidden = !playing;
      if (!playing && document.activeElement === skip) {
        line.focus();
      }
    }
  });
  language.bind(({ speeds }) => {
    speed.replaceChildren(
      ...catalogKeys(delays).map((id) => new Option(speeds[id], id)),
    );
    speed.value = pace;
  });
  speed.onchange = () => {
    pace = dialoguePace(speed.value, false);
    saves.write(key, pace);
    writer.setPace(pace);
    line.focus();
  };

  // Capture before choice handlers. The click which starts a new line
  // must never also finish it, and revealing must never take a choice.
  box.addEventListener(
    "click",
    (event) => {
      if (
        !writer.playing ||
        event.target === speed ||
        event.target instanceof HTMLOptionElement
      ) {
        return;
      }

      event.preventDefault();
      event.stopPropagation();
      writer.finish();
    },
    true,
  );
  box.addEventListener("keydown", (event) => {
    if (
      !writer.playing ||
      event.target === speed ||
      !["Enter", "Space", "KeyE"].includes(event.code)
    ) {
      return;
    }

    event.preventDefault();
    if (!event.repeat) {
      writer.finish();
    }
  });

  return {
    show(text: string, immediate = false) {
      // Announce the complete line once. Only the visual span animates.
      line.setAttribute("aria-label", text);
      writer.play(text, immediate ? "instant" : pace);
    },
    cancel: writer.cancel,
    focus: () => {
      line.focus();
    },
  };
}
