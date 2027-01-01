import { play } from "./game";
import { firstBowl } from "./simulation/opening";
import { languagePicker } from "./language";
import { storage } from "./storage";

const picker = document.querySelector<HTMLSelectElement>("#language");
const start = document.querySelector<HTMLButtonElement>("#new-game");
const resume = document.querySelector<HTMLButtonElement>("#continue");
if (!picker || !start || !resume) {
  throw new Error("Missing menu controls");
}

const language = languagePicker(picker);
const params = new URLSearchParams(location.search);
const sandbox = params.has("playground");
const saves = storage(sandbox);
const saved = saves.load("cheonri.opening");
const direct = sandbox && !params.has("opening");

function enter(fresh: boolean) {
  const chapter = firstBowl(fresh ? null : saved);
  if (direct || (!fresh && saved === null)) {
    chapter.skip();
  }

  play(language, saves, chapter, fresh, direct);
}

if (direct) {
  enter(false);
} else {
  resume.disabled = saved === null && saves.load("cheonri.day") === null;
  start.disabled = false;
  resume.onclick = () => {
    enter(false);
  };

  start.onclick = () => {
    if (resume.disabled || confirm(language.messages.ui.restartGame)) {
      enter(true);
    }
  };
}
