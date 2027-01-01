import { test } from "node:test";
import assert from "node:assert/strict";
import { village } from "../content/village.ts";
import { activities, products, goods } from "../content/catalog.ts";
import { places } from "../content/places.ts";
import { applyEffects, type Dialogue } from "../simulation/actions.ts";
import { decodeStory, minutesPerDay, type Visit } from "../simulation/story.ts";
import { villageLife } from "../simulation/life.ts";
import { obstacles } from "../layout.ts";

await test("the registry resolves every dialogue, route, schedule and shop", () => {
  const ids = new Set(village.residents.map((r) => r.id));
  assert.equal(ids.size, village.residents.length);
  for (const route of village.routes) {
    assert.ok(ids.has(route.to));
  }

  const checked = new Set<Dialogue>();

  function check(node: Dialogue) {
    if (checked.has(node)) {
      return;
    }

    checked.add(node);
    if (node.speaker !== undefined) {
      assert.ok(ids.has(node.speaker), node.speaker);
    }

    for (const choice of node.choices ?? []) {
      assert.ok(choice.command.trim());
      if (choice.next) {
        check(choice.next);
      }
    }
  }

  for (const [id, node] of Object.entries(village.dialogues)) {
    assert.ok(ids.has(id), id);
    assert.ok(node);
    check(node);
  }

  for (const good of goods) {
    const { price, name, receipt } = products[good];
    assert.ok(Number.isSafeInteger(price) && price > 0);
    for (const line of [name, receipt]) {
      assert.ok(line.en.trim() && line.ko.trim());
    }
  }

  for (const activity of Object.values(activities)) {
    if ("stock" in activity) {
      assert.equal(new Set(activity.stock).size, activity.stock.length);
    }
  }

  for (const resident of village.residents) {
    let previous = -1;
    assert.equal(resident.schedule[0].hour, 0);
    for (const stop of resident.schedule) {
      assert.ok(stop.hour > previous && stop.hour < 24, resident.id);
      assert.ok(Object.values(places).some((p) => p === stop.place));
      previous = stop.hour;
    }
  }
});
await test("every registered resident reaches every stop and offers unambiguous choices", () => {
  const life = villageLife(village, obstacles);
  const seen = new Set<Visit>();
  for (let i = 0; i < minutesPerDay * 2.5; i++) {
    life.tick(0.1);
    for (const actor of life.actors) {
      if (actor.moving || seen.has(actor.visit)) {
        continue;
      }

      const { x, z } = actor.visit.place;
      assert.ok(
        Math.hypot(actor.pose.x - x, actor.pose.z - z) < 0.001,
        actor.person.id,
      );
      life.talk(actor.pose);
      const menu = life.conversation();
      assert.ok(menu);
      assert.equal(menu.person.id, actor.person.id);
      const keys = menu.choices.map((c) => c.command);
      assert.equal(new Set(keys).size, keys.length, actor.person.id);
      life.end();
      seen.add(actor.visit);
    }
  }

  assert.equal(
    seen.size,
    village.residents.reduce((n, p) => n + p.schedule.length, 0),
  );
});
await test("an unavailable last item rolls back payment, time and memory together", () => {
  const state = decodeStory(null, village);
  state.inventory.coins = 4;
  const original = structuredClone(state);
  assert.equal(
    applyEffects({ state }, [
      { buy: "tea" },
      { advance: 16 },
      { remember: "gift" },
      { take: "yakgwa" },
    ]),
    undefined,
  );
  assert.deepEqual(state, original);
  const updated = applyEffects({ state }, [
    { grant: "tea" },
    { if: { has: "tea" }, then: [{ remember: "tea" }] },
  ]);
  assert.equal(updated?.memories.tea, 1);
  assert.deepEqual(state, original);
});

await test("the assembled village remains plain serializable data", () => {
  const restored: unknown = JSON.parse(JSON.stringify(village));
  assert.deepEqual(restored, village);
});
