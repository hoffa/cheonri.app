import { breeze } from "../breeze.ts";
import { seasons } from "../seasons.ts";
import { petModel } from "../pet.ts";
import { pets } from "../appearance.ts";
import { fixtureBatch } from "../furnishings.ts";
import { treeGeometry } from "../trees.ts";
import { renderBudgets } from "./render-budgets.ts";
import { houseGeometry, pavilionDeck } from "../hanok.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { fixedRate, frameClock } from "../clock.ts";
import { walk, createWalker } from "../walk.ts";
import {
  houses,
  sites,
  obstacles,
  pond,
  furnishings,
  trees,
} from "../layout.ts";
import { followDistance, companionTrail } from "../companion.ts";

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

await test("each house including its walkable parts stays within its triangle budget", () => {
  for (const style of new Set(sites.map((s) => s.style))) {
    const model = houseGeometry(style);
    const { position, color } = model.attributes;
    assert.ok(position && color);
    const floor = style === "jeongja" ? pavilionDeck() : undefined;
    const floorCount = floor?.getAttribute("position").count ?? 0;
    assert.ok((position.count + floorCount) / 3 < renderBudgets.houseTriangles);
    floor?.dispose();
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
  const { follower, follow } = companionTrail();
  assert.ok(
    Math.abs(Math.hypot(follower.x, follower.z) - followDistance) < 1e-6,
  );

  function travel(x: number, z: number, frames: number) {
    for (let i = 0; i < frames; i++) {
      walk(player, { x, z }, 1 / 30, 0, obstacles);
      follow(player, 1 / 30);
      for (const b of obstacles) {
        assert.ok(
          Math.abs(follower.x - b.x) > b.halfX ||
            Math.abs(follower.z - b.z) > b.halfZ,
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
  assert.ok(follower.z > Math.max(...pond.map((b) => b.z + b.halfZ)));
  assert.ok(Math.abs(follower.x - player.x + followDistance) < 0.1);
  const distance = follower.distance;
  travel(0, 0, 10);
  assert.equal(follower.distance, distance);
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
  const geometry = fixtureBatch(furnishings).geometry;
  const positions = geometry.getAttribute("position");
  assert.ok(positions.array.every(Number.isFinite));
  assert.equal(positions.count, geometry.getAttribute("color").count);
  for (const prop of furnishings) {
    const p = { ...createWalker(), x: prop.x, z: prop.z + prop.halfZ + 1 };
    walk(p, { x: 0, z: -1 }, 0.35, 0, obstacles);
    assert.ok(Math.abs(p.z - prop.z - prop.halfZ - 0.5) < 1e-6);
  }
});
await test("all companions share the same trail and keep finite walk and preview poses", () => {
  const { follower, follow } = companionTrail();
  follow({ x: 0, z: 1 }, 0.1);
  for (const id of pets) {
    const model = petModel(id);
    model.pose(0.4);
    const { geometry } = model.legs;
    geometry.computeBoundingBox();
    assert.equal(geometry.boundingBox?.min.y, 0);
    assert.equal(model.legs.count, 4);
    for (let i = 0; i < 4; i++) {
      assert.equal(model.legs.instanceMatrix.array[i * 16 + 13], 0);
    }

    model.place(follower, 1);
    assert.equal(model.mesh.position.x, follower.x);
    assert.equal(model.mesh.position.z, follower.z);
    assert.equal(model.mesh.rotation.y, follower.facing);
    assert.ok(model.legs.instanceMatrix.array.every(Number.isFinite));
    model.place({ ...follower, x: -1600, z: -736 }, 2, true);
    model.mesh.updateMatrixWorld(true);
    model.mesh.traverse((node) => {
      assert.ok(node.matrixWorld.elements.every(Number.isFinite));
    });
    model.dispose();
  }
});

await test("the entire village lane stays open to player and companion in both directions", () => {
  for (const x of [-1, 1]) {
    const p = createWalker();
    const { follow, follower } = companionTrail();
    for (let i = 0; i < 370; i++) {
      walk(p, { x, z: 0 }, 1 / 30, 0, obstacles);
      follow(p, 1 / 30);
    }

    assert.ok(x * p.x > 43);
    assert.ok(x * follower.x > 40);
  }
});
await test("the same seasonal particle batch updates without overflowing", () => {
  const effect = breeze();
  for (const season of seasons) {
    effect.change(season, 0);
    const start = effect.mesh.instanceMatrix.array.slice();
    effect.update(0.1);
    assert.ok(
      effect.mesh.count > 0 &&
        effect.mesh.count <= effect.mesh.instanceMatrix.count,
    );
    assert.ok(effect.mesh.instanceMatrix.array.every(Number.isFinite));
    assert.notDeepEqual(start, effect.mesh.instanceMatrix.array);
  }
});
