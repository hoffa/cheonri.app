import { summit } from "./content/landscape.ts";
import { routes } from "./trails.ts";
import { distance } from "./paths.ts";
import { road, onRoad } from "./crossings.ts";
import type { Life } from "./simulation/life";
import type { Language } from "./locales";
import type { Direction } from "./walk";
import type { roadWalk } from "./travel";

// The village lane is straight and clear. Offer guidance only within reach of it.
export function roadControl(
  player: Direction,
  guide: ReturnType<typeof roadWalk>,
) {
  const button = document.querySelector<HTMLButtonElement>("#road");
  if (!button) {
    throw new Error("Missing road control");
  }

  const control = button;
  const climb = document.querySelector<HTMLButtonElement>("#summit");
  if (!climb) {
    throw new Error("Missing summit control");
  }

  climb.onclick = () => {
    guide.start(summit);
  };

  let target = { x: 0, z: road.z };
  let toLane = routes.towards(target);
  const ascent = routes.towards(summit);
  control.onclick = () => {
    if (guide.active) {
      guide.stop();
    } else {
      guide.start(target);
    }
  };

  return (lang: Language, goal: Life["actors"][number] | undefined) => {
    const next = goal?.visit.place.x ?? 0;
    if (next !== target.x) {
      target = { x: next, z: road.z };
      toLane = routes.towards(target);
      if (guide.active && guide.destination !== summit) {
        if (goal) {
          guide.start(target);
        } else {
          guide.stop();
        }
      }
    }

    const hit = routes.nearest(player);
    const trail = !onRoad(player) && hit.gap < 3;
    const toTop = ascent(hit).remaining;
    const toRoad = toLane(hit).remaining;
    const remaining = guide.destination === summit ? toTop : toRoad;
    const showClimb =
      !guide.active &&
      distance(player, summit) > 1 &&
      (trail || (onRoad(player) && player.x <= 5));
    if (climb.hidden === showClimb) {
      climb.hidden = !showClimb;
    }
    if (showClimb) {
      const label =
        (lang === "en" ? "△ Summit" : "△ 정상까지") +
        " · " +
        String(Math.ceil(toTop)) +
        " m";
      if (climb.textContent !== label) {
        climb.textContent = label;
      }
    }

    const available =
      (onRoad(player) || trail) &&
      remaining > 2.5 &&
      (goal !== undefined || remaining > 6);
    const hidden = !guide.active && !available;
    if (hidden !== control.hidden) {
      control.hidden = hidden;
    }
    if (control.hidden) {
      return;
    }

    const name = goal?.person.name[lang] ?? (lang === "en" ? "home" : "집");
    let text =
      lang === "en" ? "Walk " + (goal ? "to " : "") + name : name + "까지 걷기";
    if (guide.active) {
      text = lang === "en" ? "Stop walking" : "걷기 중지";
    }

    text += " · " + String(Math.ceil(remaining)) + " m";
    if (control.textContent !== text) {
      control.textContent = text;
    }
  };
}
