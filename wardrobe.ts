import {
  jackets,
  bottoms,
  styles,
  pins,
  hats,
  ornaments,
  tones,
  outfits,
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

// Miniatures use the same dyes and garment cuts as the player.
function miniature(look: Pick<Appearance, "jacket" | "bottom">) {
  const fabric = bottoms[look.bottom];
  const hem =
    fabric.cut === "chima"
      ? "M17 17H31L39 41Q24 46 9 41Z"
      : "M14 18H34L36 34L32 42H26L24 28L22 42H16L12 34Z";
  return `<svg viewBox="0 0 48 48" aria-hidden="true" stroke="#51312b" stroke-width="1.4" stroke-linejoin="round">
   <path fill="${color(fabric.color)}" d="${hem}"/>
   <path d="M19 25L17 40M29 25L31 40" opacity=".25" fill="none"/>
   <path fill="${color(jackets[look.jacket].color)}" d="M17 5H31L45 13L40 23L33 19V22H15V19L8 23L3 13Z"/>
   <path fill="none" stroke="#fff6dd" stroke-width="3" d="M18 6L25 15L30 6"/>
   <path fill="none" stroke="#972f3c" stroke-width="2.5" d="M20 17H31M26 16L30 26"/>
  </svg>`;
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
  }
  for (const outfit of outfits) {
    const { jacket, bottom, name } = outfit;
    option(
      "sets",
      name,
      miniature(outfit) + name,
      () => draft.jacket === jacket && draft.bottom === bottom,
      () => {
        draft = { ...draft, jacket, bottom };
      },
    );
  }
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
  choices("jacket", jackets);
  choices("bottom", bottoms);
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
