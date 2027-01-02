import * as T from "three";
import { frameClock } from "../clock";
import type { languagePicker } from "../language";
import { workshopText as labels } from "../locales/story/workshop";
import { type Activity, text, ink, gold } from "./paint";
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
  let cached: Activity | undefined;
  let brush: CanvasRenderingContext2D | undefined;
  let texture: T.CanvasTexture | undefined;
  let game: Activity | undefined;
  let pointer: number | undefined;
  let previousLabel = "";
  let leave = () => {};
  let restart = () => {};
  let dirty = false;

  function open(create: () => Activity, exit: () => void) {
    pause();
    game = create();
    restart = () => {
      game = create();
    };

    leave = exit;
    previousLabel = canvas.ariaLabel ?? "";
    canvas.removeAttribute("aria-describedby");
    document.body.dataset["activity"] = "";
    dirty = true;
  }

  function close() {
    game = undefined;
    cached = undefined;
    pointer = undefined;
    delete document.body.dataset["activity"];
    canvas.ariaLabel = previousLabel;
    canvas.setAttribute("aria-describedby", "hint");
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

  canvas.addEventListener("pointerdown", (e) => {
    if (!game || pointer !== undefined || e.button !== 0) {
      return;
    }

    e.stopImmediatePropagation();
    const p = point(e);
    const scale = span / Math.min(canvas.clientWidth, canvas.clientHeight);
    if (
      p.x < 60 - (canvas.clientWidth * scale) / 2 &&
      p.y < 42 - (canvas.clientHeight * scale) / 2
    ) {
      close();

      return;
    }

    dirty = true;
    if (game.result() !== undefined) {
      restart();

      return;
    }

    canvas.setPointerCapture(e.pointerId);
    pointer = e.pointerId;
    game.down(p);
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

    const dt = clock(now, 30);
    if (
      dt === undefined ||
      (!dirty && (!game.tick || game.result() !== undefined))
    ) {
      return true;
    }

    dirty = false;
    if (!brush) {
      const surface = document.createElement("canvas");
      const context = surface.getContext("2d");
      if (!context) {
        throw new Error("Missing workshop drawing context");
      }

      brush = context;
    }

    const c = brush;
    const { width, height } = canvas;
    if (!texture || c.canvas.width !== width || c.canvas.height !== height) {
      c.canvas.width = width;
      c.canvas.height = height;
      texture?.dispose();
      texture = new T.CanvasTexture(c.canvas);
      texture.colorSpace = T.SRGBColorSpace;
      texture.magFilter = T.NearestFilter;
      texture.minFilter = T.NearestFilter;
      texture.generateMipmaps = false;
    }

    const scale = Math.min(width, height) / span;
    const left = -width / scale / 2;
    const top = -height / scale / 2;
    // Rasterize the stationary landscape or fabric once per round and viewport.
    if (
      cached !== game ||
      scenery.width !== width ||
      scenery.height !== height
    ) {
      scenery.width = width;
      scenery.height = height;
      const background = scenery.getContext("2d");
      if (!background) {
        throw new Error("Missing workshop scenery context");
      }

      background.setTransform(scale, 0, 0, scale, width / 2, height / 2);
      background.lineCap = "round";
      game.backdrop(background);
      cached = game;
    }

    c.resetTransform();
    c.drawImage(scenery, 0, 0);
    c.setTransform(scale, 0, 0, scale, width / 2, height / 2);
    c.lineCap = "round";
    game.tick?.(dt);
    game.paint(c);
    const lang = language.current;
    const result = game.result();
    const hint = result === undefined ? game.hint() : labels.again[lang];
    const heading = game.heading();
    c.fillStyle = ink;
    c.fillRect(left, top, -2 * left, 31);
    c.fillRect(left, -top - 30, -2 * left, 30);
    text(c, "‹ " + labels.leave[lang], left + 26, top + 16, 12, gold);
    text(c, heading, 8, top + 16, 14);
    text(c, hint, 0, -top - 15, 13);
    if (result !== undefined) {
      c.fillStyle = ink;
      c.fillRect(-87, 70, 174, 30);
      text(c, result, 0, 86, 15, gold);
    }

    const label = [heading, result, hint].filter(Boolean).join(" · ");
    if (canvas.ariaLabel !== label) {
      canvas.ariaLabel = label;
    }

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
      open(
        () =>
          pottery(
            language.current,
            {
              get session() {
                return host.session;
              },

              press(n) {
                host.press(n);
                if (host.session) {
                  save();
                } else {
                  leave = finish;
                  close();
                }
              },
            },
            help,
          ),
        exit,
      );
    },
  };
}
