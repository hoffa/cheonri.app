import { element } from "./element";
import type { languagePicker } from "./language";
import { hairColors } from "./layers";
import {
  appearanceOptions,
  type Appearance,
  type PreviewMode,
} from "./appearance";
import {
  angleFor,
  equip,
  equipped,
  iconColumns,
  icons,
  pages,
  shelves,
  type Rack,
} from "./wardrobe-stock";
import atlas from "./wardrobe-icons.png";

type Editor = {
  save(next: Appearance): void;
  pause(): void;
  preview(look: Appearance, angle: number, mode: PreviewMode): void;
  finish(look: Appearance): void;
};

type Page = (typeof pages)[number];
const indices = new Map(icons.map(({ item }, index) => [item.id, index]));
const rows = Math.ceil(icons.length / iconColumns);

function thumbnail(id: string) {
  const index = indices.get(id);
  if (index === undefined) {
    throw new Error("Missing wardrobe icon " + id);
  }

  const icon = document.createElement("i");
  icon.setAttribute("aria-hidden", "true");
  icon.style.backgroundImage = 'url("' + atlas + '")';
  icon.style.backgroundSize =
    String(iconColumns * 100) + "% " + String(rows * 100) + "%";
  const x = ((index % iconColumns) * 100) / (iconColumns - 1);
  const y = (Math.floor(index / iconColumns) * 100) / (rows - 1);
  icon.style.backgroundPosition = String(x) + "% " + String(y) + "%";
  if (id === "waist.none" || id === "wrap.none" || id === "coat.none") {
    icon.textContent = "×";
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
  const stage = element("#portrait", HTMLElement);
  const tabs = element("#sections", HTMLElement);
  const racks = element("#racks", HTMLElement);
  const colors = element("#hair-colors", HTMLElement);
  const grid = element("#stock", HTMLElement);
  let saved = initial;
  let draft = saved;
  let angle = 0;
  let page: Page = pages[0];
  let rack: Rack = "jacket";
  let frame = 0;
  let drag: { id: number; start: number; angle: number } | undefined;

  function preview() {
    cancelAnimationFrame(frame);
    editor.preview(draft, angle, page.mode);
  }

  function rotate(next: number) {
    angle = next;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(preview);
  }

  stage.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) {
      return;
    }

    stage.setPointerCapture(e.pointerId);
    drag = { id: e.pointerId, start: e.clientX, angle };
  };

  stage.onpointermove = (e) => {
    if (drag?.id === e.pointerId) {
      rotate(
        drag.angle +
          ((e.clientX - drag.start) * Math.PI * 2) / stage.clientWidth,
      );
    }
  };

  stage.onlostpointercapture = () => {
    drag = undefined;
  };

  stage.onkeydown = (e) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      rotate(angle + ((e.key === "ArrowLeft" ? -1 : 1) * Math.PI) / 12);
    }
  };

  function renderHairColors() {
    colors.hidden = rack !== "hair";
    if (colors.hidden) {
      return;
    }

    const controls = appearanceOptions.hairColor.map((tone) => {
      const button = document.createElement("button");
      const swatch = document.createElement("span");
      swatch.style.backgroundColor =
        "#" + hairColors[tone].toString(16).padStart(6, "0");
      button.append(swatch);
      button.ariaLabel = language.messages.hairColor[tone];
      button.title = button.ariaLabel;
      button.ariaPressed = String(tone === draft.hairColor);
      button.onclick = () => {
        draft = { ...draft, hairColor: tone };
        for (const control of controls) {
          control.ariaPressed = String(control === button);
        }

        preview();
      };

      return button;
    });
    colors.replaceChildren(...controls);
  }

  function renderStock() {
    const t = language.messages;
    const shelf = shelves[rack];
    const controls = shelf.items.map((item) => {
      const button = document.createElement("button");
      const label = item.label(t);
      button.append(thumbnail(item.id));
      button.ariaLabel = label;
      button.title = label;
      button.dataset["item"] = item.id;
      button.onclick = () => {
        draft = equip(draft, item);
        angle = angleFor(item) ?? angle;
        markSelection();
        preview();
      };

      return button;
    });

    function markSelection() {
      controls.forEach((button, i) => {
        const item = shelf.items[i];
        button.setAttribute(
          "aria-pressed",
          String(item !== undefined && equipped(draft, item)),
        );
      });
    }

    markSelection();
    grid.replaceChildren(...controls);
    grid.ariaLabel = t.ui[shelf.name];
    grid.scrollTop = 0;
  }

  function navigation() {
    const t = language.messages.ui;
    tabs.replaceChildren(
      ...pages.map((category) => {
        const button = document.createElement("button");
        button.textContent = t[category.title];
        button.ariaPressed = String(page === category);
        button.onclick = () => {
          page = category;
          rack = page.racks[0];
          angle = 0;
          stage.classList.toggle("close-up", page.mode !== "outfit");
          navigation();
          tabs
            .querySelector<HTMLButtonElement>('[aria-pressed="true"]')
            ?.focus({ preventScroll: true });
          preview();
        };

        return button;
      }),
    );
    racks.hidden = page.racks.length === 1;
    racks.replaceChildren(
      ...page.racks.map((key) => {
        const button = document.createElement("button");
        button.textContent = t[shelves[key].name];
        button.ariaPressed = String(rack === key);
        button.onclick = () => {
          rack = key;
          navigation();
          racks
            .querySelector<HTMLButtonElement>('[aria-pressed="true"]')
            ?.focus({ preventScroll: true });
        };

        return button;
      }),
    );
    renderHairColors();
    renderStock();
  }

  element("#edit", HTMLButtonElement).onclick = () => {
    draft = saved;
    angle = 0;
    editor.pause();
    stage.append(canvas);
    canvas.setAttribute("aria-label", language.messages.ui.preview);
    dialog.showModal();
    navigation();
    preview();
  };

  element("#apply", HTMLButtonElement).onclick = () => {
    saved = draft;
    editor.save(saved);
    dialog.close();
  };

  element("#cancel", HTMLButtonElement).onclick = () => {
    dialog.close();
  };

  dialog.onclose = () => {
    drag = undefined;
    cancelAnimationFrame(frame);
    document.body.prepend(canvas);
    canvas.setAttribute("aria-label", language.messages.ui.walk);
    editor.finish(saved);
  };
}
