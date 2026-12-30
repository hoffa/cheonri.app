import type { Command } from "../simulation/actions.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { village } from "../content/village.ts";
import { lines } from "../content/market.ts";
import { villageLife, type Life } from "../simulation/life.ts";
import { obstacles } from "../layout.ts";
import { minutesPerDay, startTime } from "../simulation/story.ts";
import {
  buy,
  emptyInventory,
  spend,
  readInventory,
} from "../simulation/inventory.ts";

function visit(life: Life, id: string) {
  life.end();
  const actor = life.actors.find((a) => a.person.id === id);
  assert.ok(actor);
  life.talk(actor.pose);
  assert.equal(life.conversation()?.person.id, id);
}
function shape(life: Life) {
  visit(life, "father");
  life.choose("wheel");
  for (const mark of [0, 8, 0]) {
    life.press(mark);
  }
  life.more();
}
function choose(life: Life, command: Command) {
  assert.ok(
    life.conversation()?.choices.some((c) => c.command === command),
    command,
  );
  life.choose(command);
  life.more();
}
await test("the market, kiln and meal share durable ownership, independent of the open menu", () => {
  let life = villageLife(village, obstacles);
  assert.ok(life.feed());
  assert.ok(!life.feed());
  shape(life);
  life.choose("sell");
  assert.ok(life.inventory.carried);
  assert.equal(life.destination, "merchant");
  visit(life, "merchant");
  choose(life, "sell");
  life.choose("sell");
  assert.equal(life.inventory.coins, 5);
  choose(life, "buy-yakgwa");
  choose(life, "buy-tea");
  life.choose("buy-tea");
  assert.equal(life.inventory.coins, 2);
  choose(life, "dusk");
  life = villageLife(village, obstacles, life.serialize());
  assert.ok(!life.feed());
  assert.equal(life.minutes, 1125);
  assert.equal(life.destination, "mother");
  visit(life, "mother");
  choose(life, "sweet");
  assert.equal(life.inventory.goods.yakgwa, false);
  choose(life, "supper");
  assert.equal(life.minutes, 1155);
  assert.ok(life.dining);
  assert.equal(life.inventory.goods.tea, false);
  choose(life, "pass");
  assert.equal(life.conversation()?.line, lines.toast);
  choose(life, "share");
  assert.equal(life.conversation()?.line, lines.sweetEnd);
  life = villageLife(village, obstacles, life.serialize());
  visit(life, "mother");
  life.choose("supper");
  assert.ok(!life.dining);
  life.seek(startTime + minutesPerDay);
  assert.ok(life.feed());
  visit(life, "mother");
  assert.equal(life.conversation()?.line, lines.morning);
});
await test("a plain dinner still works with no purchases and no crafting", () => {
  const life = villageLife(village, obstacles);
  life.seek(20 * 60);
  visit(life, "mother");
  choose(life, "supper");
  assert.equal(life.minutes, 1200);
  choose(life, "pass");
  assert.equal(life.conversation()?.line, lines.father);
  choose(life, "share");
  assert.equal(life.conversation()?.line, lines.end);
});
await test("invalid charges, duplicates and insufficient funds leave the wallet intact", () => {
  const bag = emptyInventory();
  bag.coins = 1;
  assert.ok(!spend(bag, -1));
  assert.ok(!spend(bag, NaN));
  assert.ok(!buy(bag, "tea"));
  assert.ok(buy(bag, "yakgwa"));
  bag.coins = 1;
  assert.ok(!buy(bag, "yakgwa"));
  assert.equal(bag.coins, 1);
  assert.deepEqual(readInventory(bag, 1), bag);
});
await test("Bori walks to the market, trades only there and leaves at eight", () => {
  const life = villageLife(village, obstacles);
  const bori = life.actors.find((a) => a.person.id === "merchant");
  assert.ok(bori);
  for (const hour of [7, 20]) {
    life.seek(hour * 60 - 1);
    life.tick(0.3);
    assert.ok(!life.working(bori));
    for (let i = 0; i < 90; i++) {
      life.tick(0.1);
    }
    assert.ok(
      Math.hypot(
        bori.pose.x - bori.visit.place.x,
        bori.pose.z - bori.visit.place.z,
      ) < 0.001,
    );
    assert.equal(life.working(bori), hour === 7 ? "market" : undefined);
  }
});
