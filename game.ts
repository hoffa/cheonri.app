import { workshop } from "./workshop/stage";
import { summit } from "./content/landscape.ts";
import { roadControl } from "./road-ui";
import { roadWalk, restorePosition } from "./travel";
import { seats } from "./content/dialogue";
import { storyPlayground } from "./playground";
import { village } from "./content/village";
import { villageLife } from "./simulation/life";
import type { storage } from "./storage";
import { storyUI } from "./story-ui";
import { courtyardMusic } from "./music";
import { seasons } from "./seasons";
import type { languagePicker } from "./language";
import { companionTrail } from "./companion";
import { controls } from "./input";
import { walkingScene } from "./scene";

import { obstacles } from "./layout";
import { frameClock, fixedRate } from "./clock";

import { wardrobe } from "./wardrobe";
import { decodeLook, saveKey } from "./appearance";
import type { firstBowl } from "./simulation/opening";
import { playOpening } from "./opening-ui";
import { dialogueUI } from "./dialogue-ui";
import { element } from "./element";
import { createWalker } from "./walk";

export function play(
  language: ReturnType<typeof languagePicker>,
  saves: ReturnType<typeof storage>,
  chapter: ReturnType<typeof firstBowl>,
  fresh: boolean,
  playground: boolean,
) {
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

  const menu = element("#menu", HTMLButtonElement);
  const box = element("#conversation", HTMLDialogElement);
  const dialogue = dialogueUI(
    box,
    element("#responses", HTMLElement),
    language,
    saves,
  );
  const positionKey = "cheonri.position";
  const player = fresh
    ? { ...createWalker(), x: -3, z: 1 }
    : restorePosition(saves.load(positionKey), obstacles);
  let companion = companionTrail(player, obstacles);
  const guide = roadWalk();
  const storyKey = "cheonri.day";
  const life = villageLife(
    village,
    obstacles,
    fresh || chapter.current ? null : saves.load(storyKey),
  );
  const updateRoad = roadControl(player, guide);
  const look = decodeLook(saves.load(saveKey));
  const saveStory = () => {
    const positionSaved = saves.write(
      positionKey,
      JSON.stringify({ x: player.x, z: player.z, facing: player.facing }),
    );
    const progressSaved =
      playground || saves.write("cheonri.opening", chapter.serialize());
    notice.hidden =
      saves.write(storyKey, life.serialize()) && positionSaved && progressSaved;
  };

  menu.onclick = () => {
    saveStory();
    if (notice.hidden || confirm(language.messages.ui.notice)) {
      location.reload();
    }
  };

  window.addEventListener("pagehide", saveStory);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      saveStory();
    }
  });
  const scene = walkingScene(canvas, look, life);
  const stage = workshop(scene.renderer, language, () => {
    guide.stop();
    input.clear();
  });
  const input = controls(
    canvas,
    () =>
      stage.active ||
      dialog.open ||
      box.open ||
      chapter.current?.kind === "card" ||
      life.talking ||
      document.activeElement instanceof HTMLSelectElement,
  );
  const view = document.querySelector<HTMLButtonElement>("#view");
  const reset = document.querySelector<HTMLButtonElement>("#reset-view");
  if (!view || !reset) {
    throw new Error("Missing camera controls");
  }

  view.onclick = () => {
    const point =
      Math.hypot(player.x - summit.x, player.z - summit.z) > 50
        ? summit
        : { x: 0, z: 0 };
    view.ariaPressed = String(
      input.orbit.landscape(Math.atan2(player.x - point.x, player.z - point.z)),
    );
  };

  reset.onclick = () => {
    input.orbit.reset();
    view.ariaPressed = "false";
  };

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

  let story: ReturnType<typeof storyUI> | undefined;

  function villageStart() {
    document.body.dataset["screen"] = "village";
    scene.setChild(false);
    if (chapter.bowl) {
      scene.displayKeepsake(chapter.bowl);
    }

    story = storyUI(
      life,
      language,
      player,
      dialogue,
      stage,
      saveStory,
      input.clear,
      () => {
        Object.assign(player, seats.player);
        companion = companionTrail(player, obstacles);
      },
    );
    if (playground) {
      storyPlayground(
        life,
        saveStory,
        story,
        stage,
        (position, offset = 1.65) => {
          guide.stop();
          // Stand on the courtyard side of each authored stop.
          const distance = Math.hypot(position.x, position.z);
          const scale = distance > offset ? 1 - offset / distance : 0;
          player.x = position.x * scale;
          player.z = position.z * scale;
          companion = companionTrail(player, obstacles);
        },
      );
    }
  }

  let updateOpening: (() => void) | undefined;
  if (chapter.current) {
    scene.setChild(true);
    updateOpening = playOpening(
      chapter,
      language,
      life,
      player,
      guide,
      dialogue,
      stage,
      saveStory,
      input.clear,
      () => {
        Object.assign(player, createWalker());
        companion = companionTrail(player, obstacles);
        input.orbit.reset();
        villageStart();
        saveStory();
      },
    );
  } else {
    villageStart();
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
  const ambient = fixedRate(10, scene.updateAmbient);
  let clock = frameClock();
  let time = 0;

  let sceneMoving = false;
  let request = 0;

  function frame(now: number) {
    request = requestAnimationFrame(frame);
    if (stage.draw(now) || chapter.current?.kind === "card") {
      return;
    }

    const direction = input.read();
    if (life.talking) {
      guide.stop();
    }

    const active = guide.active || direction.x !== 0 || direction.z !== 0;
    const dt = clock(now, active || sceneMoving ? 60 : 20);
    if (dt === undefined) {
      return;
    }

    const { yaw, moving: orbiting } = scene.advance(input.orbit.target, dt);
    const travelView = input.travelView(guide.active);
    const steering = input.orbit.steering(yaw, travelView);
    const moving =
      !life.talking && guide.step(player, direction, dt, steering, obstacles);
    input.orbit.follow(moving ? travelView : undefined, yaw, player.facing, dt);
    if (moving && hint && !hint.hidden) {
      hint.hidden = true;
    }

    if (story) {
      life.tick(dt);
      story.update(yaw, updateRoad);
    } else {
      updateOpening?.();
    }
    if (!life.eating) {
      companion.follow(player, dt);
    }

    ambient(dt);
    time += dt;
    sceneMoving =
      scene.draw(player, moving, time, dt, companion.follower) || orbiting;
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
}
