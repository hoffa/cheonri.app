import type { languagePicker } from "./language";
import type { Life } from "./simulation/life";
import type { Direction } from "./walk";

export function storyUI(
  life: Life,
  language: ReturnType<typeof languagePicker>,
  player: Direction,
  save: () => void,
  clear: () => void,
) {
  function element<T extends HTMLElement>(
    selector: string,
    kind: { new (): T },
  ) {
    const found = document.querySelector(selector);
    if (!(found instanceof kind)) {
      throw new Error("Missing village control " + selector);
    }
    return found;
  }
  const box = element("#conversation", HTMLDialogElement);
  const prompt = element("#talk", HTMLButtonElement);
  const clock = element("#village-time", HTMLElement);
  const responses = element("#responses", HTMLElement);
  const text = element("#line", HTMLElement);
  const name = element("#speaker", HTMLElement);
  function action(label: string, onClick: () => void, style = "") {
    const button = document.createElement("button");
    button.textContent = label;
    button.className = style;
    button.onclick = onClick;
    responses.append(button);
  }
  function show() {
    const current = life.conversation();
    if (!current) {
      return;
    }
    const lang = language.current;
    const ui = language.messages.ui;
    name.textContent = current.person.name[lang];
    text.textContent = current.line[lang];
    responses.replaceChildren();
    if (current.reply) {
      action(ui.more, () => {
        life.ask();
        show();
      });
    } else {
      current.person.topics.forEach((topic, index) => {
        action(topic.ask[lang], () => {
          life.ask(index);
          show();
        });
      });
      if (current.canGive && current.person.gift) {
        action(
          ui.give + " · " + current.person.gift.item.name[lang],
          () => {
            if (life.give()) {
              save();
              show();
            }
          },
          "gift",
        );
      }
    }
    action(
      ui.goodbye,
      () => {
        box.close();
      },
      "leave",
    );
    if (!box.open) {
      box.showModal();
    }
    text.focus();
  }
  function begin() {
    clear();
    life.talk(player);
    show();
  }
  box.onclose = () => {
    life.end();
    clear();
  };
  prompt.onclick = begin;
  document.addEventListener("keydown", (event) => {
    if (
      event.code === "KeyE" &&
      !event.repeat &&
      !document.querySelector("dialog[open]") &&
      !(event.target instanceof HTMLSelectElement)
    ) {
      begin();
    }
  });
  let last = "";
  function update() {
    const lang = language.current;
    const actor = life.nearby(player);
    const target = actor ?? life.actors[0];
    const minutes = Math.floor(life.minutes);
    const id = [minutes, lang, actor?.person.id, target?.visit.hour].join("/");
    if (id === last) {
      return;
    }
    last = id;
    const hh = String(Math.floor(minutes / 60) % 24).padStart(2, "0");
    const mm = String(minutes % 60).padStart(2, "0");
    clock.textContent = hh + ":" + mm;
    if (target) {
      clock.textContent +=
        "  ·  " +
        target.person.name[lang] +
        "  ·  " +
        target.visit.place.name[lang];
    }
    prompt.hidden = !actor;
    if (actor) {
      prompt.textContent =
        language.messages.ui.talk + " · " + actor.person.name[lang];
      prompt.setAttribute("aria-label", prompt.textContent);
    }
  }
  return update;
}
