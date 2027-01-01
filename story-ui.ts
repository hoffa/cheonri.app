import { villageClearance, heightAt } from "./terrain.ts";
import { placeName, nearestPath } from "./trails.ts";
import { dialogueUI } from "./dialogue-ui";
import type { storage } from "./storage";
import type { roadControl } from "./road-ui";
import { lines } from "./content/market";
import { goods, products } from "./content/catalog";
import { words, bowlLabel } from "./content/kiln";
import { day } from "./simulation/story";
import { wheelUI } from "./wheel-ui";
import type { languagePicker } from "./language";
import type { Life } from "./simulation/life";
import type { Direction } from "./walk";

export function storyUI(
  life: Life,
  language: ReturnType<typeof languagePicker>,
  player: Direction,
  saves: ReturnType<typeof storage>,
  save: () => void,
  clear: () => void,
  sit: () => void,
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
  const feed = element("#feed", HTMLButtonElement);
  feed.onclick = () => {
    if (life.feed()) {
      save();
    }
  };

  const clock = element("#village-time", HTMLElement);
  const responses = element("#responses", HTMLElement);
  const dialogue = dialogueUI(box, responses, language, saves);
  const name = element("#speaker", HTMLElement);
  const journal = element("#journey", HTMLElement);
  const wheel = wheelUI(life, element("#wheel", HTMLElement), () => {
    save();
    show();
  });

  function action(label: string, onClick: () => void, style = "") {
    const button = document.createElement("button");
    button.textContent = label;
    button.className = style;
    button.onclick = onClick;
    responses.append(button);

    return button;
  }

  let greeting: string | undefined;

  function show(repeated = false) {
    const current = life.conversation();
    if (!current) {
      return;
    }

    const lang = language.current;
    const ui = language.messages.ui;
    name.textContent = current.person.name[lang];

    responses.replaceChildren();
    box.scrollTop = 0;
    const label = bowlLabel(life.inventory)[lang];
    if (current.choices.some((choice) => choice.kind === "product")) {
      name.textContent +=
        " · " +
        String(life.inventory.coins) +
        (lang === "en" ? " coins" : "문");
    }
    if (life.session) {
      dialogue.show(words.lesson[lang], true);
      wheel.start(lang);
      action(
        ui.goodbye,
        () => {
          close();
        },
        "leave",
      );

      return;
    }

    const line = current.line[lang];
    dialogue.show(line, repeated && line === greeting);
    if (!current.reply) {
      greeting = line;
    }
    if (label) {
      name.textContent += " · " + label;
    }
    if (current.finishedPiece) {
      action(
        words.keep[lang],
        () => {
          close();
        },
        "gift",
      );
    }

    if (current.reply) {
      action(ui.more, () => {
        life.more();
        show(true);
      });
    } else {
      for (const option of current.choices) {
        action(
          (option.kind === "gift" ? ui.give + " · " : "") + option.label[lang],
          () => {
            const seated = life.dining;
            life.choose(option.command);
            if (life.dining && !seated) {
              sit();
            }

            save();
            if (!life.talking) {
              close();

              return;
            }

            show();
          },
          option.kind ?? "chapter",
        ).disabled = option.disabled;
      }
    }

    action(
      ui.goodbye,
      () => {
        close();
      },
      "leave",
    );
    if (!box.open) {
      box.showModal();
    }

    dialogue.focus();
  }

  function begin() {
    clear();
    life.talk(player);
    show();
  }

  // Clear the paused simulation synchronously so a touch immediately after
  // dismissal can start a new walk. The native close event arrives later.
  function close() {
    dialogue.cancel();
    greeting = undefined;
    wheel.stop();
    life.end();
    clear();
    box.close();
  }

  box.oncancel = (event) => {
    event.preventDefault();
    close();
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

  function update(yaw: number, updateRoad: ReturnType<typeof roadControl>) {
    const lang = language.current;
    const actor = life.nearby(player);
    const state = life.inventory;
    const route = life.route;
    const goal = life.actors.find((a) => a.person.id === route?.to);
    updateRoad(lang, route?.guided === true ? goal : undefined);
    const target = actor ?? goal;
    let arrow = "";
    if (
      goal &&
      goal !== actor &&
      (route?.guided === true ||
        life.memories.invited !== undefined ||
        state.made > 0)
    ) {
      const angle =
        Math.atan2(goal.pose.z - player.z, goal.pose.x - player.x) + yaw;
      arrow = "→↘↓↙←↖↑↗".charAt((Math.round((angle * 4) / Math.PI) + 8) % 8);
    }

    const minutes = Math.floor(life.minutes);
    const outside = villageClearance(player.x, player.z) > 0;
    const height = outside
      ? Math.floor(heightAt(player.x, player.z))
      : undefined;
    const place = outside ? placeName(player) : undefined;
    const path = outside ? nearestPath(player) : undefined;
    const bearing =
      path && path.gap >= 3
        ? "→↘↓↙←↖↑↗".charAt(
            (Math.round(
              ((Math.atan2(path.point.z - player.z, path.point.x - player.x) +
                yaw) *
                4) /
                Math.PI,
            ) +
              8) %
              8,
          ) +
          (lang === "en" ? " Path " : " 길 ") +
          String(Math.ceil(path.gap)) +
          " m"
        : "";
    const id = [
      bearing,
      place?.en,
      height,
      minutes,
      lang,
      actor?.person.id,
      target?.visit.hour,
      goal?.person.id,
      arrow,
      life.memories.fed,
      life.eating > 0,
      life.revision,
      state.coins,
      state.carried?.id,
      state.carried?.glazed,
      life.memories.invited,
      state.made,
      state.displayed?.id,
    ].join("/");
    if (id === last) {
      return;
    }

    last = id;
    const hh = String(Math.floor(minutes / 60) % 24).padStart(2, "0");
    const mm = String(minutes % 60).padStart(2, "0");
    const today = String(day(minutes));
    clock.textContent =
      (lang === "en" ? "Day " + today : today + "일째") + " · " + hh + ":" + mm;
    if (height !== undefined && place) {
      clock.textContent +=
        "  ·  " +
        place[lang] +
        "  ↑" +
        String(height) +
        " m" +
        (bearing ? " · " + bearing : "");
    } else if (target) {
      clock.textContent +=
        "  ·  " +
        target.person.name[lang] +
        "  ·  " +
        target.visit.place.name[lang];
    }

    const full = life.memories.fed === day(minutes);
    feed.hidden = full && !life.eating;
    feed.disabled = full;
    feed.textContent = full ? lines.fed[lang] : lines.feed[lang];
    const parts = [life.delivery?.name[lang], bowlLabel(state)[lang]];
    for (const item of goods) {
      if (state.goods[item] === true) {
        parts.push(products[item].name[lang]);
      }
    }

    if (state.coins) {
      parts.push(String(state.coins) + (lang === "en" ? " coins" : "문"));
    }
    if (arrow && goal) {
      parts.push(arrow + " " + goal.person.name[lang]);
    }

    journal.textContent = parts.filter(Boolean).join("  ·  ");
    journal.hidden = !journal.textContent;
    prompt.hidden = !actor;
    if (actor) {
      prompt.textContent =
        language.messages.ui.talk + " · " + actor.person.name[lang];
      prompt.setAttribute("aria-label", prompt.textContent);
    }
  }

  return { update, begin, show };
}
