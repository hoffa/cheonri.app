import { practiceAt } from "./layout";
import { workshopText } from "./locales/story/workshop";
import { formats } from "./locales/format";
import type { Language } from "./locales";
import type { Inventory } from "./simulation/inventory";
import { quality } from "./simulation/pottery";
import { historyUI } from "./history-ui";
import { element } from "./element";
import { villageClearance, heightAt } from "./terrain.ts";
import { placeName, nearestPath } from "./trails.ts";
import type { dialogueUI } from "./dialogue-ui";

import type { roadControl } from "./road-ui";
import { lines } from "./locales/story/market";
import { goods, products } from "./content/catalog";
import { words } from "./locales/story/kiln";
import { day } from "./simulation/story";
import type { Workshop } from "./workshop/stage";
import type { languagePicker } from "./language";
import type { Life } from "./simulation/life";
import type { Direction } from "./walk";

function bowlLabel({ carried }: Inventory, lang: Language) {
  return carried
    ? formats[lang].bowl(carried.glazed, quality(carried.profile))
    : "";
}

export function storyUI(
  life: Life,
  language: ReturnType<typeof languagePicker>,
  player: Direction,
  dialogue: ReturnType<typeof dialogueUI>,
  stage: Workshop,
  save: () => void,
  clear: () => void,
  sit: () => void,
) {
  const box = element("#conversation", HTMLDialogElement);
  const prompt = element("#talk", HTMLButtonElement);
  const feed = element("#feed", HTMLButtonElement);
  feed.onclick = () => {
    if (life.feed()) {
      save();
    }
  };

  const updateHistory = historyUI(language);
  const clock = element("#village-time", HTMLElement);
  const responses = element("#responses", HTMLElement);

  const name = element("#speaker", HTMLElement);
  const journal = element("#journey", HTMLElement);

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
    const label = bowlLabel(life.inventory, lang);
    if (current.choices.some((choice) => choice.kind === "product")) {
      name.textContent += " · " + formats[lang].coins(life.inventory.coins);
    }
    if (life.session) {
      dialogue.cancel();
      box.close();
      stage.lesson(
        life,
        save,
        () => {
          save();
          show();
        },
        close,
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
    const station = practiceAt(player, life.nearby(player)?.pose);
    if (station) {
      stage.practice(station);

      return;
    }

    life.talk(player);
    show();
  }

  // Clear the paused simulation synchronously so a touch immediately after
  // dismissal can start a new walk. The native close event arrives later.
  function close() {
    dialogue.cancel();
    greeting = undefined;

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
      !stage.active &&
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
    updateHistory(player);
    const actor = life.nearby(player);
    const station = practiceAt(player, actor?.pose);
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

    const format = formats[lang];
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
          " " +
          format.path +
          " " +
          format.metres(Math.ceil(path.gap))
        : "";
    const id = [
      bearing,
      place?.[lang],
      height,
      minutes,
      lang,
      station,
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
    clock.textContent =
      format.day(day(minutes)) + " · " + format.clock(minutes);
    if (height !== undefined && place) {
      clock.textContent +=
        "  ·  " +
        place[lang] +
        "  ↑" +
        format.metres(height) +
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
    const parts = [life.delivery?.name[lang], bowlLabel(state, lang)];
    for (const item of goods) {
      if (state.goods[item] === true) {
        parts.push(products[item].name[lang]);
      }
    }

    if (state.coins) {
      parts.push(format.coins(state.coins));
    }
    if (arrow && goal) {
      parts.push(arrow + " " + goal.person.name[lang]);
    }

    journal.textContent = parts.filter(Boolean).join("  ·  ");
    journal.hidden = !journal.textContent;
    prompt.hidden = !actor && !station;
    if (station) {
      prompt.textContent = workshopText[station][lang];
      prompt.ariaLabel = prompt.textContent;
    } else if (actor) {
      prompt.textContent =
        language.messages.ui.talk + " · " + actor.person.name[lang];
      prompt.setAttribute("aria-label", prompt.textContent);
    }
  }

  return { update, begin, show };
}
