import { fixtureGeometry } from "../furnishings.ts";
import { furnishings } from "../layout.ts";
import { treeGeometry } from "../trees.ts";
import { trees } from "../layout.ts";
import { renderBudgets } from "./render-budgets.ts";
import { houseGeometry } from "../hanok.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { fixedRate, frameClock } from "../clock.ts";
import { walk, createWalker } from "../walk.ts";
import { houses, sites, obstacles, pond } from "../layout.ts";
import { followDistance, puppyTrail } from "../companion.ts";

await test("world ticks independently at idle, active and high display rates", () => {
  for (const fps of [20, 30, 60, 120]) {
    let ticks = 0;
    const tick = fixedRate(10, () => ticks++);
    for (let i = 0; i < fps; i++) {
      tick(1 / fps);
    }
    assert.equal(ticks, 10);
  }
});
await test("render cap changes promptly and stalls cannot fast-forward the world", () => {
  const frame = frameClock();
  let idle = 0;
  let active = 0;
  for (let i = 0; i < 120; i++) {
    if (frame((i * 1000) / 120, 20) !== undefined) {
      idle++;
    }
  }
  for (let i = 120; i < 240; i++) {
    if (frame((i * 1000) / 120, 60) !== undefined) {
      active++;
    }
  }
  assert.equal(idle, 20);
  assert.equal(active, 60);
  assert.equal(frame(30000, 60), 0.1);
});
await test("walk up to each wall, slide along it, and count only real steps", () => {
  for (const site of sites) {
    for (const sign of [-1, 1]) {
      const p = createWalker();
      p.x = site.x + sign * (site.halfX + 1);
      p.z = site.z;
      for (let i = 0; i < 30; i++) {
        walk(p, { x: -sign, z: 0 }, 1 / 60, 0, sites);
      }
      assert.ok(Math.abs(p.x - site.x) > site.halfX);
      const before = { ...p };
      assert.equal(walk(p, { x: -sign, z: 0 }, 0.1, 0, sites), false);
      assert.equal(p.distance, before.distance);
      walk(p, { x: -sign, z: 1 }, 0.1, 0, sites);
      assert.equal(p.x, before.x);
      assert.ok(p.z > before.z);
    }
  }
});

await test("the north house blocks a direct approach but leaves a way around", () => {
  const p = createWalker();
  assert.ok(sites[0]);
  const step = (x: number, z: number, count: number) => {
    for (let i = 0; i < count; i++) {
      walk(p, { x, z }, 0.05, 0, sites);
    }
  };
  step(0, -1, 60);
  assert.ok(p.z > sites[0].z && p.z < -1);
  step(1, 0, 27);
  step(0, -1, 40);
  assert.ok(p.z < sites[0].z - sites[0].halfZ);
});

await test("each house style makes a single colored mesh within its triangle budget", () => {
  for (const style of new Set(sites.map((s) => s.style))) {
    const model = houseGeometry(style);
    const { position, color } = model.attributes;
    assert.ok(position && color);
    assert.ok(position.count / 3 < renderBudgets.houseTriangles);
    assert.equal(color.count, position.count);
    assert.ok(position.array.every(Number.isFinite));
    model.computeBoundingBox();
    assert.ok(model.boundingBox);
    assert.ok(model.boundingBox.max.y > houses[style].height);
    assert.ok(model.boundingBox.max.x > houses[style].width / 2);
  }
});

await test("the shoreline blocks movement and the puppy follows the walk around it", () => {
  const player = createWalker();
  const { dog, follow } = puppyTrail();
  assert.ok(Math.abs(Math.hypot(dog.x, dog.z) - followDistance) < 1e-6);
  function travel(x: number, z: number, frames: number) {
    for (let i = 0; i < frames; i++) {
      walk(player, { x, z }, 1 / 30, 0, obstacles);
      follow(player, 1 / 30);
      for (const b of obstacles) {
        assert.ok(
          Math.abs(dog.x - b.x) > b.halfX || Math.abs(dog.z - b.z) > b.halfZ,
        );
      }
    }
  }
  travel(0, 1, 72);
  assert.equal(player.z, Math.min(...pond.map((b) => b.z - b.halfZ)) - 0.5);
  travel(-1, 0, 40);
  travel(0, 1, 64);
  travel(1, 0, 40);
  travel(0, 0, 25);
  assert.ok(dog.z > Math.max(...pond.map((b) => b.z + b.halfZ)));
  assert.ok(Math.abs(dog.x - player.x + followDistance) < 0.1);
  const distance = dog.distance;
  travel(0, 0, 10);
  assert.equal(dog.distance, distance);
});

await test("tree species produce finite colored geometry and trunks block movement", () => {
  for (const species of new Set(trees.map((t) => t.species))) {
    const geometry = treeGeometry(species);
    const positions = geometry.getAttribute("position");
    assert.ok(positions.array.every(Number.isFinite));
    assert.equal(positions.count, geometry.getAttribute("color").count);
  }
  for (const tree of trees) {
    const player = { ...createWalker(), x: tree.x, z: tree.z + 1.2 };
    walk(player, { x: 0, z: -1 }, 0.5, 0, [tree]);
    assert.ok(Math.abs(player.z - (tree.z + tree.halfZ + 0.5)) < 1e-8);
  }
});

await test("courtyard props share one finite mesh and block walking at their footprints", () => {
  const geometry = fixtureGeometry();
  const positions = geometry.getAttribute("position");
  assert.ok(positions.array.every(Number.isFinite));
  assert.equal(positions.count, geometry.getAttribute("color").count);
  for (const prop of furnishings) {
    const p = { ...createWalker(), x: prop.x, z: prop.z + prop.halfZ + 1 };
    walk(p, { x: 0, z: -1 }, 0.35, 0, obstacles);
    assert.ok(Math.abs(p.z - prop.z - prop.halfZ - 0.5) < 1e-6);
  }
});
