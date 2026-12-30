import { potteryLesson } from "./kiln.ts";
import { familyMeal, destination, seats } from "./family.ts";
import { market } from "./market.ts";
import { words } from "../content/kiln.ts";
import type { Command, Context, Menu } from "./actions.ts";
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
  type Line,
} from "./story.ts";

export function villageLife(
  content: Village,
  obstacles: readonly Bounds[],
  raw: string | null = null,
) {
  let state = decodeStory(raw, content);
  const kiln = potteryLesson();
  const supper = familyMeal();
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
  function advance(hour: number) {
    state.minutes = (day(state.minutes) - 1) * minutesPerDay + hour * 60;
    for (const actor of actors) {
      Object.assign(actor, spawn(actor.person));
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
    const today = day(state.minutes);

    const context: Context = {
      state,
      person: person.id,
      activity: activity(actor),
      today,
      hour: (state.minutes % minutesPerDay) / 60,
    };
    const menu: Menu = { actions: [] };
    if (!supper.active) {
      kiln.offer(context, menu);
      market(context, menu, advance);
      if (
        person.id === "father" &&
        (context.activity !== "pottery" || state.inventory.made)
      ) {
        menu.actions.push({
          label: words.rest,
          command: "rest",
          run() {
            seek(today * minutesPerDay + startTime);
            return undefined;
          },
        });
      }
    }
    supper.offer(context, menu, (hour) => {
      advance(hour);
      for (const guest of actors) {
        const id = guest.person.id;
        if (id === "mother" || id === "father") {
          Object.assign(guest.pose, seats[id]);
        }
      }
    });
    if (!supper.active) {
      person.topics.forEach((topic, index) => {
        menu.actions.push({
          kind: "topic",
          command: `topic-${String(index)}` as `topic-${number}`,
          label: topic.ask,
          run: () => topic.answer,
        });
      });
      const gift = person.gift;
      if (gift && available(person)) {
        menu.actions.push({
          kind: "gift",
          command: "give",
          label: gift.item.name,
          run() {
            state.events.push({
              type: "gift",
              item: gift.item.id,
              to: person.id,
              day: today,
            });
            actor.look = { ...actor.look, ...gift.item.wear };
            return gift.thanks;
          },
        });
      }
    }
    return menu;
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
    const voice = supper.active
      ? actors.find((a) => a.person.id === supper.speaking)?.person
      : person;
    return {
      person: voice ?? person,
      choices: menu.actions.map(({ command, label, kind }) => ({
        command,
        label,
        kind,
      })),
      line: answer ?? menu.greeting ?? line,
      reply: Boolean(answer),
      finishedPiece,
      affection: given && person.gift ? person.gift.affection : 0,
    };
  }
  function choose(command: Command) {
    if (!speaker || answer || kiln.session) {
      return false;
    }
    const action = menuFor(speaker).actions.find((a) => a.command === command);
    if (!action) {
      return false;
    }
    answer = action.run();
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
    supper.end();
    speaker = undefined;
    answer = undefined;
  }
  function seek(minutes: number) {
    end();
    eating = 0;
    state.minutes = minutes;
    for (const actor of actors) {
      Object.assign(actor, spawn(actor.person));
    }
  }
  return {
    actors,
    working(actor: Actor) {
      return actor === speaker || supper.active ? undefined : activity(actor);
    },
    choose,
    press,
    get destination() {
      return destination(state, day(state.minutes));
    },
    get inventory() {
      return state.inventory;
    },
    get memories() {
      return state.memories;
    },
    get dining() {
      return supper.active;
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
