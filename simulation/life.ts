import type { Line } from "../locales/index.ts";
import { deliveries } from "../content/errands.ts";
import { potteryLesson } from "./kiln.ts";
import {
  applyEffects,
  matches,
  saleLabel,
  type Context,
  type Dialogue,
  type Option,
} from "./actions.ts";
import { seats } from "../content/dialogue.ts";
import { createWalker, walk, walkingSpeed, type Direction } from "../walk.ts";
import type { Bounds } from "../layout.ts";
import {
  day,
  minutesPerDay,
  decodeStory,
  startTime,
  visitAt,
  type Village,
  type Resident,
} from "./story.ts";

export function villageLife(
  content: Village,
  obstacles: readonly Bounds[],
  raw: string | null = null,
) {
  let state = decodeStory(raw, content);
  const kiln = potteryLesson();
  let node: Dialogue | undefined;
  let dining = false;
  let revision = 0;
  let eating = 0;

  function memory(person: Resident) {
    return state.events.find((e) => e.to === person.id);
  }

  function spawn(person: Resident) {
    const visit = visitAt(person, state.minutes);
    const { x, z, facing } = visit.place;
    const look =
      person.gift && memory(person)
        ? { ...person.look, ...person.gift.item.wear }
        : person.look;

    return {
      person,
      visit,
      look,
      pose: { ...createWalker(), x, z, facing },
      moving: false,
    };
  }

  const actors = content.residents.map(spawn);
  type Actor = (typeof actors)[number];
  let speaker: Actor | undefined;
  let answer: Line | undefined;
  let finishedPiece = false;

  function tick(dt: number) {
    if (speaker) {
      return;
    }

    eating = Math.max(0, eating - dt);
    state.minutes += dt * 4;
    for (const actor of actors) {
      actor.visit = visitAt(actor.person, state.minutes);
      const { pose, visit } = actor;
      const dx = visit.place.x - pose.x;
      const dz = visit.place.z - pose.z;
      const distance = Math.hypot(dx, dz);
      actor.moving = false;
      if (distance < 0.001) {
        pose.facing = visit.place.facing;
        continue;
      }

      // Direct courtyard paths use the same collision and stride rules as the player.
      const step = Math.min(distance, dt * 1.38);
      actor.moving = walk(
        pose,
        { x: dx / distance, z: dz / distance },
        step / walkingSpeed,
        0,
        obstacles,
      );
    }
  }

  function nearby(player: Direction) {
    let closest: Actor | undefined;
    let range = 2.8;
    for (const actor of actors) {
      const d = Math.hypot(actor.pose.x - player.x, actor.pose.z - player.z);
      if (d <= range) {
        range = d;
        closest = actor;
      }
    }

    return closest;
  }

  function talk(player: Direction) {
    if (speaker) {
      return;
    }

    speaker = nearby(player);
    if (speaker) {
      speaker.moving = false;
      speaker.pose.facing = Math.atan2(
        player.x - speaker.pose.x,
        player.z - speaker.pose.z,
      );
    }
  }

  function available(person: Resident) {
    const id = person.gift?.item.id;

    return (
      content.keepsakes.some((item) => item.id === id) &&
      !state.events.some((e) => e.item === id)
    );
  }

  function placeActors() {
    for (const actor of actors) {
      Object.assign(actor, spawn(actor.person));
      const id = actor.person.id;
      if (dining && (id === "mother" || id === "father")) {
        Object.assign(actor.pose, seats[id]);
      }
    }
  }

  function activity(actor: Actor) {
    const { pose, visit } = actor;

    return Math.hypot(pose.x - visit.place.x, pose.z - visit.place.z) < 0.01
      ? visit.activity
      : undefined;
  }

  function menuFor(actor: Actor) {
    const { person } = actor;
    const ctx: Context = {
      resident: person.id,
      state,
      activity: activity(actor),
    };
    const dialogue = node ?? content.dialogues[person.id];
    const options: Option[] = [...(dialogue?.choices ?? [])];
    if (!node) {
      person.topics.forEach((topic, index) => {
        options.push({
          command: "topic-" + String(index),
          kind: "topic",
          label: topic.ask,
          reply: topic.answer,
        });
      });
      if (person.gift && available(person)) {
        options.push({
          command: "give",
          kind: "gift",
          label: person.gift.item.name,
          reply: person.gift.thanks,
        });
      }
    }

    return {
      ctx,
      greeting: dialogue?.greetings?.find((entry) => matches(ctx, entry.when))
        ?.line,
      options: options.filter((option) => matches(ctx, option.when)),
    };
  }

  function conversation() {
    if (!speaker) {
      return;
    }

    const { person, visit } = speaker;
    const given = memory(person);
    let line = visit.greeting;
    if (given && person.gift) {
      line =
        given.day === day(state.minutes)
          ? person.gift.today
          : person.gift.later;
    }

    const menu = menuFor(speaker);
    const voice = node?.speaker;

    return {
      person:
        voice !== undefined
          ? (content.residents.find((p) => p.id === voice) ?? person)
          : person,
      choices: menu.options.map(({ command, label, kind, requires }) => ({
        disabled: !matches(menu.ctx, requires),
        command,
        label: label === "sale" ? saleLabel(state) : label,
        kind,
      })),
      line: answer ?? menu.greeting ?? line,
      reply: Boolean(answer),
      finishedPiece,
      affection: given && person.gift ? person.gift.affection : 0,
    };
  }

  function choose(command: string) {
    if (!speaker || answer || kiln.session) {
      return false;
    }

    const { ctx, options } = menuFor(speaker);
    const option = options.find((item) => item.command === command);
    if (!option || !matches(ctx, option.requires)) {
      return false;
    }

    const before = state.minutes;
    if (option.effects) {
      const updated = applyEffects(ctx, option.effects);
      if (!updated) {
        return false;
      }

      state = updated;
    }

    const { person } = speaker;
    if (option.kind === "gift" && person.gift) {
      const { item } = person.gift;
      state.events.push({
        type: "gift",
        item: item.id,
        to: person.id,
        day: day(state.minutes),
      });
      speaker.look = { ...speaker.look, ...item.wear };
    }

    revision++;
    node = option.next;
    answer = option.reply;
    switch (option.start) {
      case "pottery":
        kiln.start();
        break;
      case "sleep":
        seek(day(state.minutes) * minutesPerDay + startTime);

        return true;
      case "supper":
        dining = true;
        break;
      case undefined:
        break;
    }

    if (before !== state.minutes || option.start === "supper") {
      placeActors();
    }

    return true;
  }

  function press(offset: number) {
    if (kiln.session) {
      answer = kiln.press(offset, state, day(state.minutes));
      finishedPiece = Boolean(state.inventory.carried);
    }
  }

  function end() {
    finishedPiece = false;
    kiln.cancel();
    node = undefined;
    dining = false;
    speaker = undefined;
    answer = undefined;
  }

  function seek(minutes: number) {
    end();
    eating = 0;
    state.minutes = minutes;
    placeActors();
    revision++;
  }

  return {
    actors,
    working(actor: Actor) {
      return actor === speaker || dining ? undefined : activity(actor);
    },
    choose,
    press,
    get revision() {
      return revision;
    },

    get delivery() {
      return state.parcel === undefined ? undefined : deliveries[state.parcel];
    },

    get route() {
      if (state.parcel !== undefined) {
        return { to: deliveries[state.parcel].to, guided: true };
      }

      return content.routes.find((route) => matches({ state }, route.when));
    },

    get inventory() {
      return state.inventory;
    },

    get memories() {
      return state.memories;
    },

    get dining() {
      return dining;
    },

    get eating() {
      return eating;
    },

    feed() {
      const today = day(state.minutes);
      if (speaker || state.memories.fed === today) {
        return false;
      }

      state.memories.fed = today;
      eating = 3;

      return true;
    },

    get session() {
      return kiln.session;
    },
    tick,
    talk,
    nearby,
    conversation,
    end,
    seek,
    get gifts() {
      return state.events.length;
    },

    get talking() {
      return Boolean(speaker);
    },

    reset() {
      state = decodeStory(null, content);
      eating = 0;
      seek(startTime);
    },

    more() {
      answer = undefined;
      finishedPiece = false;
    },

    get minutes() {
      return state.minutes;
    },

    serialize() {
      return JSON.stringify(state);
    },
  };
}

export type Life = ReturnType<typeof villageLife>;
