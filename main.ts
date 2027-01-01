import { summit } from "./content/landscape.ts";
import { roadControl } from "./road-ui";
import { roadWalk, restorePosition } from "./travel";
import { seats } from "./content/dialogue";
import { storyPlayground } from "./playground";
import { village } from "./content/village";
import { villageLife } from "./simulation/life";
import { storage } from "./storage";
import { storyUI } from "./story-ui";
import { courtyardMusic } from "./music";
import { seasons } from "./seasons";
import { languagePicker } from "./language";
import { companionTrail } from "./companion";
import { controls } from "./input";
import { walkingScene, resolutions } from "./scene";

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
const dialog = document.querySelector<HTMLDialogElement>("#wardrobe");
const notice = document.querySelector("output");
if (!canvas || !notice || !hint || !dialog) {
  throw new Error("Missing walking canvas or control hint");
}

const playground = new URLSearchParams(location.search).has("playground");
const saves = storage(playground);
const positionKey = "cheonri.position";
const player = restorePosition(saves.load(positionKey), obstacles);
let companion = companionTrail(player);
const guide = roadWalk();
const storyKey = "cheonri.day";
const life = villageLife(village, obstacles, saves.load(storyKey));
const updateRoad = roadControl(player, guide);
const look = decodeLook(saves.load(saveKey));
const saveStory = () => {
  const positionSaved = saves.write(
    positionKey,
    JSON.stringify({ x: player.x, z: player.z, facing: player.facing }),
  );
  notice.hidden = saves.write(storyKey, life.serialize()) && positionSaved;
};
window.addEventListener("pagehide", saveStory);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    saveStory();
  }
});
const input = controls(
  canvas,
  () =>
    dialog.open ||
    life.talking ||
    document.activeElement instanceof HTMLSelectElement,
);
const scene = walkingScene(canvas, look, life);
const view = document.querySelector<HTMLButtonElement>("#view");
if (view) {
  let prior = 0;
  view.onclick = () => {
    const on = view.ariaPressed !== "true";
    if (on) {
      prior = input.read().yaw;
      const point =
        Math.hypot(player.x - summit.x, player.z - summit.z) > 50
          ? summit
          : { x: 0, z: 0 };
      input.face(Math.atan2(player.x - point.x, player.z - point.z));
    } else {
      input.face(prior);
    }
    scene.setOutlook(on);
    view.ariaPressed = String(on);
  };
}
const lantern = document.querySelector<HTMLButtonElement>("#lantern");
if (lantern) {
  const setLamp = (on: boolean) => {
    scene.setLantern(on);
    lantern.ariaPressed = String(on);
  };
  setLamp(saves.load("cheonri.lantern") === "true");
  lantern.onclick = () => {
    const on = lantern.ariaPressed !== "true";
    setLamp(on);
    saves.write("cheonri.lantern", String(on));
  };
}
const story = storyUI(
  life,
  language,
  player,
  saves,
  saveStory,
  input.clear,
  () => {
    Object.assign(player, seats.player);
    companion = companionTrail(player);
  },
);
if (playground) {
  storyPlayground(life, saveStory, story, (position, offset = 1.65) => {
    guide.stop();
    // Stand on the courtyard side of each authored stop.
    const distance = Math.hypot(position.x, position.z);
    const scale = distance > offset ? 1 - offset / distance : 0;
    player.x = position.x * scale;
    player.z = position.z * scale;
    companion = companionTrail(player);
  });
}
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
    if (value !== undefined) {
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
let sceneMoving = false;
let request = 0;
function frame(now: number) {
  request = requestAnimationFrame(frame);
  const { direction, yaw } = input.read();
  if (life.talking) {
    guide.stop();
  }
  const active =
    guide.active || direction.x !== 0 || direction.z !== 0 || yaw !== lastYaw;
  const dt = clock(now, active || sceneMoving ? 60 : 20);
  if (dt === undefined) {
    return;
  }
  lastYaw = yaw;
  const moving =
    !life.talking && guide.step(player, direction, dt, yaw, obstacles);
  if (moving && hint && !hint.hidden) {
    hint.hidden = true;
  }
  life.tick(dt);
  story.update(yaw, updateRoad);
  if (!life.eating) {
    companion.follow(player, dt);
  }
  ambient(dt);
  time += dt;
  sceneMoving = scene.draw(player, moving, yaw, time, dt, companion.follower);
}
function resume() {
  cancelAnimationFrame(request);
  clock = frameClock();
  if (!document.hidden && dialog?.open !== true) {
    request = requestAnimationFrame(frame);
  }
}
wardrobe(
  dialog,
  canvas,
  look,
  {
    save(next) {
      notice.hidden = saves.write(saveKey, JSON.stringify(next));
    },
    pause() {
      guide.stop();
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
