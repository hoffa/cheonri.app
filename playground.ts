import { stations } from "./layout";
import type { Workshop } from "./workshop/stage";
import { landmarks, historyNotes } from "./content/history";
import { pavilions } from "./buildings.ts";
import { places } from "./content/landscape.ts";
import { pineBridge, halfRun } from "./crossings.ts";
import { day, minutesPerDay, startTime } from "./simulation/story";
import type { Life } from "./simulation/life";
import type { Direction } from "./walk";

export function storyPlayground(
  life: Life,
  save: () => void,
  story: { begin: () => void; show: () => void },
  workshop: Workshop,
  visitActor: (position: Direction, offset?: number) => void,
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
        String(life.gifts) +
        " · " +
        JSON.stringify({ ...life.inventory, ...life.memories });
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

  function prepare(stage: "invite" | "play" | "bowl" | "home") {
    life.reset();
    const mother = life.actors.find((a) => a.person.id === "mother");
    const father = life.actors.find((a) => a.person.id === "father");
    if (!mother || !father) {
      return;
    }

    life.talk(mother.pose);
    life.choose("invite");
    life.end();
    visitActor(father.pose);
    if (stage === "invite") {
      return;
    }
    if (stage === "play") {
      story.begin();
      life.choose("wheel");
      story.show();

      return;
    }

    life.talk(father.pose);
    life.choose("wheel");
    life.session?.down({ x: 60, y: 0 });
    life.session?.up({ x: 84, y: 0 });
    life.fire();

    life.end();
    visitActor(mother.pose);
    if (stage === "home") {
      life.talk(mother.pose);
      life.choose("display");
      life.end();
      life.seek(startTime + minutesPerDay);
      visitActor(father.pose);
    }
  }

  for (const { bounds, note } of landmarks) {
    jump(historyNotes[note].title.en, () => {
      visitActor({ x: bounds.x, z: bounds.z + bounds.halfZ + 1 }, 0);
    });
  }

  for (const station of stations) {
    jump("Practice " + station.kind, () => {
      visitActor({ x: station.x, z: station.z - 1.4 }, 0);
      workshop.practice(station.kind);
    });
  }

  jump("Start lesson", () => {
    prepare("invite");
  });
  jump("Play pottery", () => {
    prepare("play");
  });
  jump("Spawn bowl", () => {
    prepare("bowl");
  });
  jump("After gift", () => {
    prepare("home");
  });
  jump("Market day", () => {
    prepare("bowl");
    const vendor = life.actors.find((a) => a.person.id === "merchant");
    if (vendor) {
      visitActor(vendor.pose);
    }
  });
  jump("Family supper", () => {
    prepare("bowl");
    const vendor = life.actors.find((a) => a.person.id === "merchant");
    if (!vendor) {
      return;
    }

    life.talk(vendor.pose);
    for (const command of ["sell", "buy-yakgwa", "buy-tea", "dusk"] as const) {
      life.choose(command);
      life.more();
    }

    life.end();
    const mother = life.actors.find((a) => a.person.id === "mother");
    if (mother) {
      visitActor(mother.pose);
    }
  });
  for (const place of places) {
    jump(place.name.en, () => {
      life.end();
      visitActor(place, 0);
    });
  }

  const pavilion = pavilions[0];
  if (pavilion) {
    jump("Jeongja", () => {
      life.end();
      visitActor(pavilion, 0);
    });
  }

  for (const [name, x] of [
    ["West market", -27],
    ["Cottage yard", -14],
    ["Cloth shop", 112],
    ["Courtyard gate", 121],
  ] as const) {
    jump(name, () => {
      life.end();
      visitActor({ x, z: 1 }, 0);
    });
  }

  jump("Bridge steps", () => {
    life.end();
    visitActor({ x: pineBridge.x - halfRun(pineBridge), z: pineBridge.z }, 0);
  });
  jump("Pine bridge", () => {
    life.end();
    visitActor(pineBridge, 0);
  });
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
