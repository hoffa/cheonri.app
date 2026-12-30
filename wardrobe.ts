import { textile } from "./fabric";
import {
  cuts,
  dyes,
  patterns,
  type Dye,
  type Pattern,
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
  preview(look: Appearance, angle: number): void;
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

export function wardrobe(
  dialog: HTMLDialogElement,
  canvas: HTMLCanvasElement,
  initial: Appearance,
  editor: Editor,
) {
  let saved = initial;
  let draft = initial;
  let angle = 0;
  const stage = element("#portrait");
  const updates: (() => void)[] = [];
  function refresh() {
    for (const update of updates) {
      update();
    }
    editor.preview(draft, angle);
  }
  function option(
    group: string,
    label: string,
    html: string,
    selected: () => boolean,
    choose: () => void,
  ) {
    const button = document.createElement("button");
    button.setAttribute("aria-label", label);
    button.innerHTML = html;
    button.onclick = () => {
      choose();
      refresh();
    };
    updates.push(() => {
      button.setAttribute("aria-pressed", String(selected()));
    });
    element("#" + group).append(button);
    return button;
  }
  for (const part of ["jacket", "skirt", "pants"] as const) {
    const patternKey = `${part}Pattern` as const;
    const label = part.charAt(0).toUpperCase() + part.slice(1);
    for (const id of Object.keys(dyes) as Dye[]) {
      const dye = dyes[id];
      const swatch = option(
        part,
        label + " · " + dye.name,
        '<i style="background:' + color(dye.color) + '"></i>',
        () => draft[part] === id,
        () => {
          draft = { ...draft, [part]: id };
        },
      );
      swatch.title = dye.name;
    }
    for (const id of Object.keys(patterns) as Pattern[]) {
      const button = option(
        patternKey,
        label + " · " + patterns[id],
        '<canvas width="16" height="16" aria-hidden="true"></canvas>' +
          patterns[id],
        () => draft[patternKey] === id,
        () => {
          draft = { ...draft, [patternKey]: id };
        },
      );
      const ctx = button.querySelector("canvas")?.getContext("2d");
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
    element("#jacket-name").textContent = dyes[draft.jacket].name;
    element("#bottom-name").textContent = dyes[draft[draft.cut]].name;
  });
  function choices<K extends keyof Appearance>(
    key: K,
    items: Record<Appearance[K], string | { name: string; color: number }>,
  ) {
    for (const id of Object.keys(items) as Appearance[K][]) {
      const item = items[id];
      const label = typeof item === "string" ? item : item.name;
      const html =
        typeof item === "string"
          ? item
          : '<i style="background:' + color(item.color) + '"></i>' + label;
      option(
        key,
        label,
        html,
        () => draft[key] === id,
        () => {
          draft = { ...draft, [key]: id };
        },
      );
    }
  }
  choices("cut", cuts);
  choices("hair", styles);
  choices("skin", tones);
  choices("pin", pins);
  choices("hat", hats);
  for (const id of Object.keys(ornaments) as Appearance["ornament"][]) {
    const item = ornaments[id];
    option(
      "ornament",
      item.name,
      "<strong>" + item.name + "</strong><span>" + item.description + "</span>",
      () => draft.ornament === id,
      () => {
        draft = { ...draft, ornament: id };
      },
    );
  }
  const pages = dialog.querySelectorAll<HTMLButtonElement>("[aria-controls]");
  for (const tab of pages) {
    tab.onclick = () => {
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
      editor.preview(draft, angle);
    };
  }
  element("#edit").onclick = () => {
    draft = saved;
    angle = 0;
    editor.pause();
    stage.append(canvas);
    canvas.setAttribute("aria-label", "Character preview");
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
    canvas.setAttribute("aria-label", "Cheonri walking test");
    editor.finish(saved);
  };
}
