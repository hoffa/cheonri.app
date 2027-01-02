import { test } from "node:test";
import assert from "node:assert/strict";
import { Color, Group, DirectionalLight, HemisphereLight } from "three";
import { daylight } from "../daylight.ts";
import { displayBowl } from "../bowl.ts";
import { village } from "../content/village.ts";
import { father } from "../content/father.ts";
import { words } from "../locales/story/kiln.ts";
import { obstacles } from "../layout.ts";
import { villageLife } from "../simulation/life.ts";
import { wheel, blank, quality } from "../simulation/pottery.ts";
import {
  emptyInventory,
  readInventory,
  craft,
  useBowl,
} from "../simulation/inventory.ts";

const kiln = father.schedule[1].place;
const home = { x: 0, z: 0 };
await test("overstretching can be reversed before release, while Father steadies young hands", () => {
  for (const assisted of [true, false]) {
    const clay = wheel(assisted);
    clay.down({ x: 59, y: -44 });
    clay.move({ x: 120, y: -90 });
    assert.equal(clay.danger, !assisted);
    clay.move({ x: 60, y: -48 });
    assert.ok(!clay.danger);
    clay.up({ x: 120, y: -90 });
    assert.equal(clay.failed, !assisted);
    assert.equal(clay.ready, assisted);
  }

  assert.equal(quality(blank()), 100);
});
await test("only the owner can spend a bowl, once, and a displayed bowl survives a reload", () => {
  const shop = emptyInventory();
  assert.ok(craft(shop, blank(), 1));
  assert.ok(!craft(shop, blank(), 1));
  assert.ok(!useBowl(shop, 1, "glaze"));
  assert.ok(useBowl(shop, 1, "sell"));
  assert.equal(shop.coins, 6);
  assert.ok(!useBowl(shop, 1, "sell"));
  assert.ok(craft(shop, blank(), 1));
  assert.ok(!useBowl(shop, 1, "display"));
  assert.ok(useBowl(shop, 2, "glaze"));
  assert.ok(!useBowl(shop, 2, "glaze"));
  assert.equal(shop.coins, 4);
  assert.ok(useBowl(shop, 2, "display"));
  assert.ok(!useBowl(shop, 2, "sell"));
  const restored = readInventory({ ...shop, carried: shop.displayed }, 1);
  assert.deepEqual(restored, shop);
  assert.ok(craft(shop, blank(), 2));
  assert.ok(!useBowl(shop, 3, "display"));
  const broken = readInventory(
    {
      ...shop,
      coins: -1,
      carried: { ...shop.carried, profile: [3, null, 4] },
    },
    2,
  );
  assert.equal(broken.carried, undefined);
  assert.equal(broken.coins, 0);
  assert.deepEqual(broken.displayed, restored.displayed);
});
await test("a pouch gift, invitation, unfinished lesson and completed bowl survive only at durable checkpoints", () => {
  const original = villageLife(village, obstacles);
  original.talk(home);
  assert.ok(original.choose("give"));
  original.more();
  original.choose("invite");
  original.choose("wheel");
  assert.equal(Boolean(original.session), false);
  original.end();
  original.talk(kiln);
  original.choose("wheel");
  original.session?.down({ x: 60, y: 0 });
  original.session?.up({ x: 78, y: 0 });
  const life = villageLife(village, obstacles, original.serialize());
  assert.equal(life.gifts, 1);
  assert.equal(life.memories.invited, 1);
  assert.equal(Boolean(life.session), false);
  assert.equal(life.inventory.made, 0);
  life.talk(kiln);
  life.choose("wheel");
  life.session?.down({ x: 60, y: 0 });
  life.session?.up({ x: 0, y: 0 });
  life.fire();
  assert.equal(life.conversation()?.line, words.again);
  life.more();
  life.choose("wheel");
  life.session?.down({ x: 60, y: 0 });
  life.session?.up({ x: 80, y: 0 });
  const shape = life.session?.profile;
  assert.ok(shape);
  life.fire();
  life.fire();
  assert.equal(life.inventory.made, 1);
  life.more();
  life.choose("display");
  assert.ok(life.inventory.carried);
  life.end();
  life.talk(home);
  life.choose("display");
  const next = villageLife(village, obstacles, life.serialize());
  assert.equal(next.actors[0]?.look.ornament, "pouch");
  assert.deepEqual(next.inventory.displayed?.profile, shape);
  const group = new Group();
  const draw = displayBowl(group);
  draw(next.inventory.displayed);
  draw(next.inventory.displayed);
  assert.equal(group.children.length, 1);
  next.talk(kiln);
  next.choose("rest");
  next.talk(kiln);
  assert.equal(next.conversation()?.line, words.progress);
  next.reset();
  draw(next.inventory.displayed);
  assert.equal(group.children.length, 0);
});
await test("Father walks between home and the wheel, and cannot teach en route", () => {
  const life = villageLife(village, obstacles);
  const actor = life.actors.find((a) => a.person === father);
  assert.ok(actor);
  life.seek(359);
  life.tick(0.3);
  life.talk(actor.pose);
  life.choose("wheel");
  assert.equal(Boolean(life.session), false);
  life.end();
  for (const hour of [6, 19, 0]) {
    if (hour !== 6) {
      life.seek((hour || 24) * 60 - 1);
    }

    for (let i = 0; i < 80; i++) {
      life.tick(0.1);
    }

    assert.ok(
      Math.hypot(
        actor.pose.x - actor.visit.place.x,
        actor.pose.z - actor.visit.place.z,
      ) < 0.001,
    );
  }
});
await test("dawn, day, dusk and night recur smoothly through midnight", () => {
  const sun = new DirectionalLight();
  const ground = new Color();
  const light = daylight(
    sun,
    new HemisphereLight(),
    ground,
    new Color(),
    new Color(),
  );
  const sample = (minutes: number) => {
    light(minutes, false);

    return ground.getHex();
  };

  assert.equal(new Set([0, 6, 12, 18].map((h) => sample(h * 60))).size, 4);
  assert.equal(sample(1439), sample(1440));
  assert.equal(sample(480), sample(1920));
  assert.equal(sample(480), 0xffffff);
});
await test("street lanterns fade at dusk and dawn without a midnight jump", async () => {
  const { lamplight } = await import("../lanterns.ts");
  assert.deepEqual(
    [0, 6, 6.5, 8, 17, 17.5, 18, 24].map((hour) => lamplight(hour * 60)),
    [1, 1, 0.5, 0, 0, 0.5, 1, 1],
  );
});
