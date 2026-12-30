import { onRoad } from "./crossings.ts";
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
  let target = 0;
  control.onclick = () => {
    if (guide.active) {
      guide.stop();
    } else {
      guide.start(target);
    }
  };
  return (lang: Language, goal: Life["actors"][number] | undefined) => {
    const next = goal?.visit.place.x ?? 0;
    if (next !== target && guide.active) {
      if (goal) {
        guide.start(next);
      } else {
        guide.stop();
      }
    }
    target = next;
    const distance = Math.abs(target - player.x);
    const available =
      onRoad(player) && distance > 2.5 && (goal !== undefined || distance > 6);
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
    text += " · " + String(Math.ceil(distance)) + " m";
    if (control.textContent !== text) {
      control.textContent = text;
    }
  };
}
