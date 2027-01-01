import { coats, shoes, wraps, hairColors } from "./layers";
import { jeogori, chima } from "./hanbok";
import { designs, pendant } from "./norigae";
import type { Messages } from "./locales/en";
import type { languagePicker } from "./language";
import { textile } from "./fabric";
import {
  appearanceOptions,
  customize,
  dyeable,
  accents,
  palettes,
  pets,
  type PreviewMode,
  eyes,
  brows,
  cheeks,
  lips,
  cuts,
  dyes,
  patterns,
  type Dye,
  styles,
  pins,
  hats,
  ornaments,
  tones,
  type Appearance,
} from "./appearance";

type Editor = {
  save(next: Appearance): void;
  pause(): void;
  preview(look: Appearance, angle: number, mode: PreviewMode): void;
  finish(look: Appearance): void;
};

function color(n: number) {
  return "#" + n.toString(16).padStart(6, "0");
}

function element(selector: string) {
  const found = document.querySelector<HTMLElement>(selector);
  if (!found) {
    throw new Error("Missing wardrobe element " + selector);
  }

  return found;
}

function labelGarment(button: HTMLButtonElement, part: string, name: string) {
  button.title = name;
  button.setAttribute("aria-label", part + " · " + name);
  if (!button.firstElementChild) {
    button.textContent = name;
  }
}

function garmentIcon(
  part: "jacket" | "skirt",
  body: number,
  trim: number,
  tie: number,
) {
  const icon = document.createElement("canvas");
  icon.width = 32;
  icon.height = 26;
  icon.setAttribute("aria-hidden", "true");
  const ctx = icon.getContext("2d");
  if (ctx) {
    const fill = (d: string, tint: number) => {
      ctx.fillStyle = color(tint);
      ctx.fill(new Path2D(d));
    };

    if (part === "jacket") {
      fill("M12 3 5 5 0 16 6 19 9 13 9 22H23V13L26 19 32 16 27 5 20 3Z", body);
      fill("M0 16 6 19 7 16 1 13ZM32 16 26 19 25 16 31 13Z", trim);
      fill("M11 3 17 12 21 3H19L16 8 13 3Z", 0xfff8e9);
      fill("M14 10H21V13H19L21 20H19L17 13V19H15V13H14Z", tie);
    } else {
      fill("M10 2H22L29 23Q16 27 3 23Z", body);
      fill("M10 2H22V5H10ZM3 23 4 21Q16 24 28 21L29 23Q16 27 3 23Z", trim);
      ctx.globalAlpha = 0.4;
      fill("M13 5 9 23H12ZM19 5 20 23H23Z", trim);
    }
  }

  return icon;
}

export function wardrobe(
  dialog: HTMLDialogElement,
  canvas: HTMLCanvasElement,
  initial: Appearance,
  editor: Editor,
  language: ReturnType<typeof languagePicker>,
) {
  let saved = initial;
  let draft = initial;
  let angle = 0;
  let mode: PreviewMode = "outfit";
  const stage = element("#portrait");
  const updates: (() => void)[] = [];

  function refresh() {
    for (const update of updates) {
      update();
    }

    editor.preview(draft, angle, mode);
  }

  function option<K extends keyof Appearance>(key: K, id: Appearance[K]) {
    const button = document.createElement("button");
    button.onclick = () => {
      draft = customize(draft, key, id);
      if (key === "pin") {
        angle = id === "binyeo" || id === "daenggi" ? Math.PI * 0.85 : 0;
      }
      if (key === "hair") {
        angle = id === "jjok" || id === "braid" ? Math.PI * 0.8 : 0;
      }
      if (key === "hat") {
        angle = 0;
      }

      refresh();
    };

    updates.push(() => {
      button.setAttribute("aria-pressed", String(draft[key] === id));
    });
    element("#" + key).append(button);

    return button;
  }

  function swatch(button: HTMLButtonElement, tint: number) {
    const chip = document.createElement("i");
    chip.style.background = color(tint);
    button.append(chip);
  }

  for (const id of appearanceOptions.jacketStyle) {
    const button = option("jacketStyle", id);
    if (id !== "custom") {
      const { color: body, cuff, tie } = jeogori[id];
      button.append(garmentIcon("jacket", body, cuff, tie));
    }

    language.bind((t) => {
      labelGarment(button, t.parts.jacket, t.jacketStyle[id]);
    });
  }

  for (const id of appearanceOptions.skirtStyle) {
    const button = option("skirtStyle", id);
    if (id !== "custom") {
      const { color: body, facing } = chima[id];
      button.append(garmentIcon("skirt", body, facing, facing));
    }

    language.bind((t) => {
      labelGarment(button, t.parts.skirt, t.skirtStyle[id]);
    });
  }

  for (const part of ["jacket", "skirt", "pants"] as const) {
    const patternKey = `${part}Pattern` as const;
    for (const id of appearanceOptions[part]) {
      const button = option(part, id);
      swatch(button, dyes[id].color);
      language.bind((t) => {
        button.title = t.dyes[id];
        button.setAttribute("aria-label", t.parts[part] + " · " + t.dyes[id]);
      });
    }

    for (const id of patterns) {
      const button = option(patternKey, id);
      const icon = document.createElement("canvas");
      icon.width = 16;
      icon.height = 16;
      icon.setAttribute("aria-hidden", "true");
      const name = document.createElement("span");
      button.append(icon, name);
      language.bind((t) => {
        name.textContent = t.patterns[id];
        button.setAttribute(
          "aria-label",
          t.parts[part] + " · " + t.patterns[id],
        );
      });
      const ctx = icon.getContext("2d");
      let dye: Dye | undefined;
      updates.push(() => {
        if (ctx && dye !== draft[part]) {
          dye = draft[part];
          ctx.putImageData(new ImageData(textile(dye, id), 16), 0, 0);
        }
      });
    }
  }

  updates.push(() => {
    element("#skirt-panel").hidden = draft.cut !== "skirt";
    element("#pants-panel").hidden = draft.cut !== "pants";
    const t = language.messages;
    element("#jacket-custom").hidden = draft.jacketStyle !== "custom";
    element("#skirt-custom").hidden = draft.skirtStyle !== "custom";
    element("#jacket-name").textContent =
      draft.jacketStyle === "custom"
        ? t.dyes[draft.jacket]
        : t.jacketStyle[draft.jacketStyle];
    element("#bottom-name").textContent =
      draft.cut === "skirt" && draft.skirtStyle !== "custom"
        ? t.skirtStyle[draft.skirtStyle]
        : t.dyes[draft[draft.cut]];
  });

  function choices<
    K extends
      | "pet"
      | "eyes"
      | "brows"
      | "cheeks"
      | "lips"
      | "cut"
      | "coat"
      | "wrap"
      | "shoes"
      | "hairColor"
      | "hair"
      | "pin"
      | "hat"
      | "skin",
  >(
    key: K,
    ids: readonly Appearance[K][],
    names: (t: Messages) => Record<Appearance[K], string>,
    pigment?: (id: Appearance[K]) => number | null,
  ) {
    for (const id of ids) {
      const button = option(key, id);
      const tint = pigment?.(id);
      if (typeof tint === "number") {
        swatch(button, tint);
      }

      const name = document.createElement("span");
      button.append(name);
      language.bind((t) => {
        name.textContent = names(t)[id];
      });
    }
  }

  choices("pet", pets, (t) => t.pet);
  choices("eyes", eyes, (t) => t.eyes);
  choices("brows", brows, (t) => t.brows);
  choices(
    "cheeks",
    appearanceOptions.cheeks,
    (t) => t.cheeks,
    (id) => cheeks[id],
  );
  choices(
    "lips",
    appearanceOptions.lips,
    (t) => t.lips,
    (id) => lips[id],
  );
  choices("cut", cuts, (t) => t.cut);
  choices(
    "coat",
    appearanceOptions.coat,
    (t) => t.coat,
    (id) => coats[id]?.color ?? null,
  );
  choices(
    "wrap",
    appearanceOptions.wrap,
    (t) => t.wrap,
    (id) => wraps[id]?.cloth ?? null,
  );
  choices(
    "shoes",
    appearanceOptions.shoes,
    (t) => t.shoes,
    (id) => shoes[id].upper,
  );
  choices(
    "hairColor",
    appearanceOptions.hairColor,
    (t) => t.hairColor,
    (id) => hairColors[id],
  );
  choices("hair", styles, (t) => t.hair);
  choices(
    "skin",
    appearanceOptions.skin,
    (t) => t.skin,
    (id) => tones[id].color,
  );
  choices("pin", pins, (t) => t.pin);
  choices("hat", hats, (t) => t.hat);
  for (const id of ornaments) {
    const button = option("ornament", id);
    const name = document.createElement("strong");
    const description = document.createElement("span");
    button.append(name, description);
    language.bind((t) => {
      const item = t.ornament[id];
      name.textContent = item.name;
      description.textContent = item.description;
      button.setAttribute("aria-label", item.name);
      button.setAttribute("aria-description", item.description);
    });
  }

  for (const id of designs) {
    const button = option("norigae", id);
    const icon = document.createElement("canvas");
    icon.width = 32;
    icon.height = 58;
    icon.setAttribute("aria-hidden", "true");
    const ctx = icon.getContext("2d");
    if (ctx) {
      ctx.translate(16, 1);
      ctx.scale(0.1, 0.1);
      for (const { tone, x, y, rx, ry, angle: tilt } of pendant(id)) {
        ctx.fillStyle = color(tone);
        ctx.beginPath();
        ctx.ellipse(x, y, rx, ry, -tilt, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const name = document.createElement("span");
    button.append(icon, name);
    language.bind((t) => {
      name.textContent = t.norigae[id];
      button.setAttribute(
        "aria-label",
        t.ornament.norigae.name + " · " + t.norigae[id],
      );
    });
  }

  updates.push(() => {
    element("#designs").hidden = draft.ornament !== "norigae";
  });
  for (const item of dyeable) {
    const key = `${item}Color` as const;
    const panel = document.createElement("div");
    const heading = document.createElement("h3");
    const row = document.createElement("div");
    row.className = "options dyes";
    row.id = key;
    panel.append(heading, row);
    element("#accents").append(panel);
    const label = (t: Messages, id: Appearance[typeof key]) =>
      id === "gold" ? t.ui.gold : t.dyes[id];
    for (const id of palettes[item]) {
      const button = option(key, id);
      swatch(button, accents[id].color);
      language.bind((t) => {
        button.title = label(t, id);
        button.setAttribute(
          "aria-label",
          t.ornament[item].name + " · " + button.title,
        );
      });
    }

    updates.push(() => {
      panel.hidden = draft.ornament !== item;
      const t = language.messages;
      heading.textContent = t.ui.accent + " · " + label(t, draft[key]);
    });
  }

  const pages = dialog.querySelectorAll<HTMLButtonElement>("[aria-controls]");
  for (const tab of pages) {
    tab.onclick = () => {
      const panel = tab.getAttribute("aria-controls");
      mode = "outfit";
      if (panel === "face") {
        mode = "face";
      } else if (panel === "companions") {
        mode = "pet";
      }

      stage.classList.toggle("close-up", mode !== "outfit");
      if (mode !== "outfit") {
        angle = 0;
      }

      editor.preview(draft, angle, mode);
      for (const button of pages) {
        button.setAttribute("aria-pressed", String(tab === button));
        element("#" + String(button.getAttribute("aria-controls"))).hidden =
          tab !== button;
      }
    };
  }

  for (const turn of stage.querySelectorAll("button")) {
    turn.onclick = () => {
      angle += (Number(turn.value) * Math.PI) / 4;
      editor.preview(draft, angle, mode);
    };
  }

  element("#edit").onclick = () => {
    draft = saved;
    angle = 0;
    editor.pause();
    stage.append(canvas);
    canvas.setAttribute("aria-label", language.messages.ui.preview);
    dialog.showModal();
    refresh();
  };

  element("#apply").onclick = () => {
    saved = draft;
    editor.save(saved);
    dialog.close();
  };

  element("#cancel").onclick = () => {
    dialog.close();
  };

  dialog.onclose = () => {
    document.body.prepend(canvas);
    canvas.setAttribute("aria-label", language.messages.ui.walk);
    editor.finish(saved);
  };
}
