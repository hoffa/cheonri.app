import { createWalker, walk, walkingSpeed, type Direction } from "../walk.ts";
import type { Bounds } from "../layout.ts";
import {
  day,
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
  const state = decodeStory(raw, content);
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
  function tick(dt: number) {
    if (speaker) {
      return;
    }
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
      content.inventory.some((item) => item.id === id) &&
      !state.events.some((e) => e.item === id)
    );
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
    return {
      person,
      line: answer ?? line,
      reply: Boolean(answer),
      canGive: available(person),
      affection: given && person.gift ? person.gift.affection : 0,
    };
  }
  function give() {
    if (!speaker || answer || !available(speaker.person)) {
      return false;
    }
    const { person } = speaker;
    if (!person.gift) {
      return false;
    }
    state.events.push({
      type: "gift",
      item: person.gift.item.id,
      to: person.id,
      day: day(state.minutes),
    });
    speaker.look = { ...speaker.look, ...person.gift.item.wear };
    answer = person.gift.thanks;
    return true;
  }
  function end() {
    speaker = undefined;
    answer = undefined;
  }
  function seek(minutes: number) {
    end();
    state.minutes = minutes;
    for (const actor of actors) {
      Object.assign(actor, spawn(actor.person));
    }
  }
  return {
    actors,
    tick,
    talk,
    nearby,
    conversation,
    give,
    end,
    seek,
    get gifts() {
      return state.events.length;
    },
    get talking() {
      return Boolean(speaker);
    },
    reset() {
      state.events = [];
      seek(startTime);
    },
    ask(index?: number) {
      answer =
        index === undefined ? undefined : speaker?.person.topics[index]?.answer;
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
