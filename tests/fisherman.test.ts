import assert from "node:assert/strict";
import { test } from "node:test";
import { village } from "../content/village.ts";
import { fishIds, fish } from "../content/fish.ts";
import { obstacles } from "../layout.ts";
import { villageLife, type Life } from "../simulation/life.ts";
import { minutesPerDay, startTime } from "../simulation/story.ts";

function talk(life: Life, id = "fisherman") {
  const actor = life.actors.find((a) => a.person.id === id);
  assert.ok(actor);
  life.talk(actor.pose);
  assert.equal(life.conversation()?.person.id, id);
}

await test("each fish is sold once per inventory slot, only at the open pond stall", () => {
  assert.equal(fishIds.length, 5);
  for (const id of fishIds) {
    const cost = fish[id].price;
    const life = villageLife(
      village,
      obstacles,
      JSON.stringify({
        minutes: startTime,
        events: [],
        inventory: { coins: cost },
      }),
    );
    const buy = "buy-" + id;
    talk(life, "merchant");
    assert.ok(!life.choose(buy));
    life.end();
    life.seek(18 * 60);
    talk(life);
    assert.ok(!life.choose(buy));
    assert.ok(!life.choose("net"));
    life.end();
    life.seek(minutesPerDay + startTime);
    talk(life);
    assert.ok(life.choose(buy));
    assert.equal(life.inventory.coins, 0);
    life.more();
    assert.equal(
      life.conversation()?.choices.some((c) => c.command === buy),
      false,
    );
    const saved = villageLife(village, obstacles, life.serialize());
    assert.equal(saved.inventory.goods[id], true);
    talk(saved, "mother");
    assert.ok(saved.choose("gift-" + id));
    assert.ok(!saved.inventory.goods[id]);
    saved.more();
    assert.ok(saved.choose("supper"));
    assert.match(saved.conversation()?.line.en ?? "", /fish is ready/);
  }
});
await test("the free catch survives reload, and giving fish is limited to one per day", () => {
  const life = villageLife(
    village,
    obstacles,
    JSON.stringify({ minutes: startTime, events: [], inventory: { coins: 2 } }),
  );
  talk(life);
  assert.ok(!life.choose("buy-carp"));
  assert.ok(life.choose("buy-loach"));
  life.more();
  assert.ok(life.choose("net"));
  assert.ok(!life.choose("buy-crucian"));
  assert.ok(life.choose("keep"));
  const saved = villageLife(village, obstacles, life.serialize());
  talk(saved, "mother");
  assert.ok(saved.choose("gift-crucian"));
  saved.more();
  assert.ok(!saved.choose("gift-loach"));
  saved.end();
  saved.seek(minutesPerDay + startTime);
  talk(saved);
  assert.ok(!saved.choose("net"));
  saved.end();
  talk(saved, "mother");
  assert.ok(saved.choose("gift-loach"));
});
await test("releasing the carp leaves a lasting greeting and no free fish", () => {
  const life = villageLife(village, obstacles);
  talk(life);
  assert.ok(life.choose("net"));
  assert.ok(life.choose("release"));
  const saved = villageLife(village, obstacles, life.serialize());
  saved.seek(minutesPerDay + startTime);
  talk(saved);
  assert.match(saved.conversation()?.line.en ?? "", /flash of gold/);
  assert.ok(!saved.choose("net"));
  assert.equal(saved.inventory.goods.crucian, undefined);
});
