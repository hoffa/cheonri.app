import { test } from "node:test";
import assert from "node:assert/strict";
import { mother, village } from "../content/village.ts";
import { obstacles } from "../layout.ts";
import { villageLife } from "../simulation/life.ts";
import {
  visitAt,
  minutesPerDay,
  startTime,
  type Visit,
} from "../simulation/story.ts";

await test("a whole day follows the schedule through walkable paths", () => {
  const life = villageLife(village, obstacles);
  const actor = life.actors[0];
  assert.ok(actor);
  const visited = new Set<Visit>();
  for (let i = 0; i < 3600; i++) {
    const before = { ...actor.pose };
    life.tick(0.1);
    assert.ok(
      Math.hypot(actor.pose.x - before.x, actor.pose.z - before.z) < 0.14,
    );
    for (const wall of obstacles) {
      assert.ok(
        Math.abs(actor.pose.x - wall.x) >= wall.halfX ||
          Math.abs(actor.pose.z - wall.z) >= wall.halfZ,
      );
    }

    if (!actor.moving) {
      assert.ok(
        Math.hypot(
          actor.pose.x - actor.visit.place.x,
          actor.pose.z - actor.visit.place.z,
        ) < 0.001,
      );
      visited.add(actor.visit);
    }
  }

  assert.equal(visited.size, mother.schedule.length);
  assert.equal(visitAt(mother, startTime), actor.visit);
});
await test("conversations pause motion, validate distance and transfer a gift once", () => {
  const life = villageLife(village, obstacles);
  life.talk({ x: 55, z: 1 });
  assert.equal(life.conversation(), undefined);
  assert.equal(life.choose("give"), false);
  life.talk({ x: 0, z: 0 });
  life.tick(12);
  assert.equal(life.minutes, startTime);
  life.choose("topic-0");
  assert.equal(life.conversation()?.line, mother.topics[0]?.answer);
  life.more();
  assert.ok(life.choose("give"));
  assert.ok(!life.choose("give"));
  assert.equal(life.conversation()?.affection, 5);
  const restored = villageLife(village, obstacles, life.serialize());
  restored.talk({ x: 0, z: 0 });
  assert.equal(restored.actors[0]?.look.ornament, "pouch");
  assert.equal(restored.conversation()?.line, mother.gift.today);
  assert.ok(!restored.choose("give"));
  restored.seek(startTime + minutesPerDay);
  restored.talk({ x: 0, z: 0 });
  assert.equal(restored.conversation()?.line, mother.gift.later);
});
await test("another resident uses the shared gift inventory and keeps independent memories", () => {
  const second = {
    ...mother,
    id: "neighbor",
    schedule: [
      {
        hour: 0,
        place: { x: 8, z: 0, facing: 0, name: { en: "Workshop", ko: "공방" } },
        greeting: { en: "Hello", ko: "안녕" },
      },
    ] as const,
  };
  const life = villageLife(
    { ...village, residents: [mother, second] },
    [],
    "{bad",
  );
  life.talk({ x: 8, z: 0 });
  assert.equal(life.conversation()?.line.en, "Hello");
  assert.ok(life.choose("give"));
  life.end();
  life.talk({ x: 0, z: 0 });
  assert.equal(life.conversation()?.affection, 0);
  assert.equal(life.choose("give"), false);
  assert.equal(life.actors[0]?.look.ornament, "none");
});

await test("retired or corrupt gift data cannot grant a second gift or equip an unknown item", () => {
  const gift = {
    type: "gift",
    to: mother.id,
    item: mother.gift.item.id,
    day: 1,
  };
  const life = villageLife(
    village,
    obstacles,
    JSON.stringify({
      minutes: startTime,
      events: [
        null,
        { ...gift, day: 2 },
        { ...gift, to: "missing" },
        { ...gift, item: "unknown" },
        gift,
        gift,
      ],
    }),
  );
  assert.deepEqual(JSON.parse(life.serialize()), {
    inventory: life.inventory,
    memories: life.memories,
    minutes: startTime,
    events: [gift],
  });
});
