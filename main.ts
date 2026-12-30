import { courtyardMusic } from "./music";
import { seasons } from "./seasons";
import { languagePicker } from "./language";
import { companionTrail } from "./companion";
import { controls } from "./input";
import { walkingScene, resolutions } from "./scene";
import { createWalker, walk } from "./walk";
import { obstacles } from "./layout";
import { frameClock, fixedRate } from "./clock";

import { wardrobe } from "./wardrobe";
import { decodeLook, saveKey } from "./appearance";
const selector = document.querySelector<HTMLSelectElement>("#language");
if (!selector) {
  throw new Error("Missing language picker");
}
const language = languagePicker(selector);
const music = document.querySelector<HTMLButtonElement>("#music");
if (music) {
  courtyardMusic(music);
}
const canvas = document.querySelector<HTMLCanvasElement>("body > canvas");
const hint = document.querySelector<HTMLElement>("#hint");
const dialog = document.querySelector("dialog");
const notice = document.querySelector("output");
if (!canvas || !notice || !hint || !dialog) {
  throw new Error("Missing walking canvas or control hint");
}
const player = createWalker();
const companion = companionTrail();
let saved = null;
try {
  saved = localStorage.getItem(saveKey);
} catch {
  /* Storage may be disabled. */
}
const look = decodeLook(saved);
const input = controls(
  canvas,
  () => dialog.open || document.activeElement instanceof HTMLSelectElement,
);
const scene = walkingScene(canvas, look);
// Demo control only. A calendar can drive the same scene API later.
function demoPicker<T extends string>(
  id: string,
  values: readonly T[],
  initial: T,
  labels: (t: typeof language.messages) => Record<T, string>,
  apply: (value: T) => void,
) {
  const picker = document.querySelector<HTMLSelectElement>(id);
  if (!picker) {
    throw new Error("Missing demo control " + id);
  }
  for (const value of values) {
    const option = new Option("", value);
    picker.add(option);
    language.bind((t) => {
      option.text = labels(t)[value];
    });
  }
  picker.value = initial;
  picker.onchange = () => {
    const value = values[picker.selectedIndex];
    if (value) {
      apply(value);
    }
    picker.blur();
  };
}
demoPicker("#season", seasons, "spring", (t) => t.seasons, scene.setSeason);
demoPicker(
  "#resolution",
  resolutions,
  "fine",
  (t) => t.resolutions,
  scene.setResolution,
);

const ambient = fixedRate(10, scene.updateAmbient);
let clock = frameClock();
let time = 0;
let lastYaw = 0;
let request = 0;
function frame(now: number) {
  request = requestAnimationFrame(frame);
  const { direction, yaw } = input.read();
  const active = direction.x !== 0 || direction.z !== 0 || yaw !== lastYaw;
  const dt = clock(now, active ? 60 : 20);
  if (dt === undefined) {
    return;
  }
  lastYaw = yaw;
  const moving = walk(player, direction, dt, yaw, obstacles);
  if (moving && hint && !hint.hidden) {
    hint.hidden = true;
  }
  companion.follow(player, dt);
  ambient(dt);
  time += dt;
  scene.draw(player, moving, yaw, time, dt, companion.follower);
}
function resume() {
  cancelAnimationFrame(request);
  clock = frameClock();
  if (!document.hidden && !dialog?.open) {
    request = requestAnimationFrame(frame);
  }
}
wardrobe(
  dialog,
  canvas,
  look,
  {
    save(next) {
      try {
        localStorage.setItem(saveKey, JSON.stringify(next));
        notice.hidden = true;
      } catch {
        notice.hidden = false;
      }
    },
    pause() {
      input.clear();
      cancelAnimationFrame(request);
    },
    preview: scene.preview,
    finish(next) {
      scene.restore(next);
      resume();
    },
  },
  language,
);
document.addEventListener("visibilitychange", resume);
resume();
