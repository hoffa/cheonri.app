import { day, minutesPerDay, startTime } from "./simulation/story";
import type { Life } from "./simulation/life";
import type { Direction } from "./walk";

export function storyPlayground(
  life: Life,
  save: () => void,
  visitActor: (position: Direction) => void,
) {
  const tools = document.querySelector<HTMLDetailsElement>("#playground");
  if (!tools) {
    throw new Error("Missing playground");
  }
  tools.hidden = false;
  const status = document.createElement("div");
  tools.append(status);
  tools.ontoggle = () => {
    if (tools.open) {
      status.textContent =
        "Day " +
        String(day(life.minutes)) +
        " · " +
        "Gifts given " +
        String(life.gifts);
    }
  };
  const jump = (label: string, run: () => void) => {
    const button = document.createElement("button");
    button.textContent = label;
    button.onclick = () => {
      run();
      tools.open = false;
      save();
    };
    tools.append(button);
  };
  for (const actor of life.actors) {
    for (const visit of actor.person.schedule) {
      jump(actor.person.name.en + " " + String(visit.hour) + "h", () => {
        const base = Math.floor(life.minutes / minutesPerDay) * minutesPerDay;
        let minutes = base + visit.hour * 60;
        if (minutes < life.minutes) {
          minutes += minutesPerDay;
        }
        life.seek(minutes);
        visitActor(actor.pose);
      });
    }
  }
  jump("Next morning", () => {
    life.seek(day(life.minutes) * minutesPerDay + startTime);
    visitActor({ x: 0, z: 0 });
  });
  jump("Reset story", () => {
    life.reset();
    visitActor({ x: 0, z: 0 });
  });
}
