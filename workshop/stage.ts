import * as T from "three";
import { frameClock } from "../clock";
import type { languagePicker } from "../language";
import { workshopHud } from "./hud";
import type { Activity } from "./paint";
import { pottery, type Lesson } from "./pottery";
import { practice } from "./practice";

// One logical square for gestures and drawing. Extend the scenery to the viewport edges.
const span = 300;
export type Workshop = ReturnType<typeof workshop>;
export function workshop(
  renderer: T.WebGLRenderer,
  language: ReturnType<typeof languagePicker>,
  pause: () => void,
) {
  const canvas = renderer.domElement;
  const view = new T.Scene();
  const camera = new T.Camera();
  const clock = frameClock();
  const scenery = document.createElement("canvas");
  const surface = document.createElement("canvas");

  let texture: T.CanvasTexture | undefined;
  let game: Activity | undefined;
  let pointer: number | undefined;
  const hud = workshopHud(canvas, close, () => {
    dirty = true;
  });
  let leave = () => {};
  let restart = () => {};
  let dirty = false;

  function release() {
    if (game && "dispose" in game) {
      game.dispose();
    }

    texture?.dispose();
    texture = undefined;
    view.background = null;
  }

  function open(create: () => Activity, exit: () => void) {
    pause();
    game = create();
    restart = () => {
      release();
      game = create();
    };

    leave = exit;
    hud.show(game, language.current);
    dirty = true;
  }

  function close() {
    release();
    game = undefined;
    pointer = undefined;
    hud.hide();
    leave();
  }

  function point(e: PointerEvent) {
    const r = canvas.getBoundingClientRect();
    const scale = span / Math.min(r.width, r.height);

    return {
      x: (e.clientX - r.left - r.width / 2) * scale,
      y: (e.clientY - r.top - r.height / 2) * scale,
    };
  }

  // A fast drag can enter browser fling handling and swallow the next tap
  // on Fire. During a round the canvas uses pointer events exclusively.
  canvas.addEventListener(
    "touchstart",
    (event) => {
      if (game && event.cancelable) {
        event.preventDefault();
      }
    },
    { passive: false },
  );
  canvas.addEventListener("pointerdown", (e) => {
    if (!game || pointer !== undefined || e.button !== 0) {
      return;
    }

    dirty = true;
    if (game.result() !== undefined) {
      restart();

      return;
    }

    canvas.setPointerCapture(e.pointerId);
    pointer = e.pointerId;
    game.down(point(e));
  });
  canvas.addEventListener("pointermove", (e) => {
    if (pointer === e.pointerId) {
      game?.move(point(e));
      dirty = true;
    }
  });
  canvas.addEventListener("pointerup", (e) => {
    if (pointer === e.pointerId) {
      pointer = undefined;
      game?.up(point(e));
      dirty = true;
    }
  });

  function cancel() {
    pointer = undefined;
    game?.cancel();
    dirty = true;
  }

  canvas.addEventListener("lostpointercapture", (e) => {
    if (pointer === e.pointerId) {
      cancel();
    }
  });
  canvas.addEventListener("pointercancel", cancel);
  window.addEventListener("blur", cancel);
  window.addEventListener("resize", cancel);
  document.addEventListener("keydown", (e) => {
    if (game && e.code === "Escape") {
      close();
    }
  });

  function draw(now: number) {
    if (!game) {
      return false;
    }

    const dt = clock(now, pointer === undefined ? 30 : 60);
    if (
      dt === undefined ||
      (!dirty && (!game.tick || game.result() !== undefined))
    ) {
      return true;
    }

    dirty = false;
    const { width, height } = canvas;
    game.tick?.(dt);
    hud.update(game, language.current);
    const scale = Math.min(width, height) / span;
    // Rasterize the stationary landscape or fabric once per round and viewport.
    if (!texture || scenery.width !== width || scenery.height !== height) {
      scenery.width = width;
      scenery.height = height;
      const background = scenery.getContext("2d");
      if (!background) {
        throw new Error("Missing workshop scenery context");
      }

      background.setTransform(scale, 0, 0, scale, width / 2, height / 2);
      background.lineCap = "round";
      game.backdrop(background);
      texture?.dispose();
      const source = "paint" in game ? surface : scenery;
      if (source === surface) {
        surface.width = width;
        surface.height = height;
      }

      texture = new T.CanvasTexture(source);
      texture.colorSpace = T.SRGBColorSpace;
      texture.magFilter = T.NearestFilter;
      texture.minFilter = T.NearestFilter;
      texture.generateMipmaps = false;
    }
    if ("render" in game) {
      game.render(renderer, texture, scale);

      return true;
    }

    const brush = surface.getContext("2d");
    if (!brush) {
      throw new Error("Missing workshop drawing context");
    }

    brush.resetTransform();
    brush.drawImage(scenery, 0, 0);
    brush.setTransform(scale, 0, 0, scale, width / 2, height / 2);
    brush.lineCap = "round";
    game.paint(brush);
    texture.needsUpdate = true;
    view.background = texture;
    renderer.render(view, camera);

    return true;
  }

  return {
    draw,
    get active() {
      return Boolean(game);
    },

    practice(kind: keyof typeof practice) {
      open(
        () => practice[kind](language.current),
        () => {},
      );
    },

    lesson(
      host: Lesson,
      save: () => void,
      finish: () => void,
      exit: () => void,
      help?: string,
    ) {
      const clay = host.session;
      if (!clay) {
        throw new Error("No active pottery lesson");
      }

      open(
        () =>
          pottery(
            language.current,
            clay,
            save,
            () => {
              host.fire();
              if (!host.session) {
                leave = finish;
                close();
              }
            },
            help,
          ),
        exit,
      );
    },
  };
}
