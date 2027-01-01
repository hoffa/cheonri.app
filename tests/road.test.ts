import { test } from "node:test";
import assert from "node:assert/strict";
import { createWalker, walk } from "../walk.ts";
import { roadWalk, restorePosition } from "../travel.ts";
import { companionTrail } from "../companion.ts";
import { elevation, pineBridge } from "../crossings.ts";
import { bridgeGeometry } from "../bridge.ts";
import { obstacles } from "../layout.ts";
import { village } from "../content/village.ts";
import { villageLife, type Life } from "../simulation/life.ts";
import { decodeStory, minutesPerDay, startTime } from "../simulation/story.ts";
import { applyEffects } from "../simulation/actions.ts";
import { deliveries, parcels } from "../content/errands.ts";
const idle = { x: 0, z: 0 };
await test("walk all the way to school and back, with independent pet elevation and no jumps", () => {
  const geometry = bridgeGeometry(pineBridge);
  assert.ok(geometry.getAttribute("position").array.every(Number.isFinite));
  geometry.dispose();
  for (const hz of [20, 60]) {
    const player = createWalker();
    const companion = companionTrail(player);
    const guide = roadWalk();
    for (const x of [130, 0]) {
      let peak = 0;
      let petPeak = 0;
      guide.start({ x, z: 0 });
      for (let i = 0; i < 45 * hz && guide.active; i++) {
        const before = elevation(player);
        guide.step(player, idle, 1 / hz, 1.58, obstacles);
        companion.follow(player, 1 / hz);
        assert.ok(Math.abs(elevation(player) - before) < 0.07);
        peak = Math.max(peak, elevation(player));
        petPeak = Math.max(petPeak, elevation(companion.follower));
      }

      assert.ok(!guide.active);
      assert.ok(Math.abs(player.x - x) < 0.21);
      assert.equal(peak, 1.44);
      assert.equal(petPeak, peak);
      assert.equal(elevation(player), 0);
    }
  }
});
await test("water and railings block shortcuts, manual input interrupts and invalid positions reset", () => {
  const p = { ...createWalker(), x: 86 };
  const guide = roadWalk();
  guide.start({ x: 130, z: 0 });
  guide.step(p, { x: 0, z: 1 }, 1, 0, obstacles);
  assert.equal(guide.active, false);
  assert.ok(p.z > 1 && p.z < 2);
  assert.equal(elevation(p), 1.44);
  const restored = restorePosition(JSON.stringify(p), obstacles);
  assert.equal(restored.x, 86);
  assert.equal(restored.z, p.z);
  const bank = { ...createWalker(), x: 76, z: 5 };
  walk(bank, { x: 1, z: 0 }, 4, 0, obstacles);
  assert.ok(bank.x < 80);
  for (const invalid of [
    "{",
    "null",
    JSON.stringify({ ...p, z: 5 }),
    JSON.stringify({ ...p, x: "wrong" }),
  ]) {
    assert.deepEqual(restorePosition(invalid, obstacles), createWalker());
  }
});

function visit(life: Life, id: string) {
  life.end();
  const actor = life.actors.find((a) => a.person.id === id);
  assert.ok(actor);
  life.talk(actor.pose);
  assert.equal(life.conversation()?.person.id, id);
}

await test("work takes time and pays once, each delivery persists and pays only its recipient's handoff", () => {
  let life = villageLife(village, obstacles);
  visit(life, "mother");
  assert.ok(life.choose("work"));
  assert.equal(life.route?.to, "printer");
  visit(life, "printer");
  assert.ok(life.choose("sort"));
  assert.equal(life.minutes, startTime + 60);
  life.more();
  assert.ok(!life.choose("sort"));
  let total = 2;
  for (const id of parcels) {
    const job = deliveries[id];
    visit(life, job.from);
    assert.ok(life.choose("carry-" + id));
    assert.deepEqual(life.route, { to: job.to, guided: true });
    assert.equal(life.inventory.coins, total);
    life = villageLife(village, obstacles, life.serialize());
    assert.deepEqual(life.route, { to: job.to, guided: true });
    visit(life, job.from);
    assert.ok(!life.choose("deliver-" + id));
    visit(life, job.to);
    assert.ok(life.choose("deliver-" + id));
    total += job.pay;
    assert.equal(life.inventory.coins, total);
    life.more();
    assert.ok(!life.choose("deliver-" + id));
    visit(life, job.from);
    assert.ok(!life.choose("carry-" + id));
  }

  life.seek(minutesPerDay + startTime);
  visit(life, "printer");
  assert.ok(life.choose("carry-paper"));
  life.seek(2 * minutesPerDay + startTime);
  visit(life, "teacher");
  assert.ok(life.choose("deliver-paper"));
  assert.equal(life.inventory.coins, total + 5);
});
await test("unauthorized, overflowing and partial transfers leave inventory intact", () => {
  const state = decodeStory(null, village);
  assert.equal(
    applyEffects({ state, resident: "teacher" }, [{ accept: "paper" }]),
    undefined,
  );
  state.parcel = "paper";
  assert.equal(
    applyEffects({ state, resident: "printer" }, [{ deliver: "paper" }]),
    undefined,
  );
  assert.equal(
    applyEffects({ state, resident: "teacher" }, [
      { deliver: "paper" },
      { take: "tea" },
    ]),
    undefined,
  );
  assert.equal(state.parcel, "paper");
  assert.equal(state.inventory.coins, 0);
  state.inventory.coins = Number.MAX_SAFE_INTEGER;
  assert.equal(
    applyEffects({ state, resident: "teacher" }, [{ deliver: "paper" }]),
    undefined,
  );
  assert.equal(state.parcel, "paper");
});
