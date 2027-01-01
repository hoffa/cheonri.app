import { distantLand } from "../horizon.ts";
import { distance, network, polyline } from "../paths.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { Vector3, Mesh, Raycaster, MeshBasicMaterial } from "three";
import { spacing, heightAt, tileRadius, tileSize, riverX } from "../terrain.ts";
import { groundMesh } from "../ground-mesh.ts";
import { summit, places, trailhead, southPath } from "../content/landscape.ts";
import { passable } from "../landscape.ts";
import { paths } from "../trails.ts";
import { createWalker } from "../walk.ts";
import { roadWalk, restorePosition } from "../travel.ts";
import { companionTrail } from "../companion.ts";
import { obstacles } from "../layout.ts";

await test("both sides of the valley lead to the same summit with continuous heights", () => {
  for (const start of [trailhead, places[1], southPath[2]]) {
    assert.ok(start);
    const p = { ...createWalker(), ...start };
    const pet = companionTrail(p);
    const guide = roadWalk();
    for (const target of [summit, 0] as const) {
      guide.start(target === 0 ? { x: 0, z: 0 } : target);
      for (let i = 0; i < 10000 && guide.active; i++) {
        const y = heightAt(p.x, p.z);
        guide.step(p, { x: 0, z: 0 }, 0.1, 1, obstacles);
        pet.follow(p, 0.1);
        assert.ok(Math.abs(heightAt(p.x, p.z) - y) < 0.22);
        assert.ok(distance(p, pet.follower) < 2.5);
      }

      assert.ok(distance(p, target === 0 ? { x: 0, z: 0 } : summit) < 0.21);
      assert.equal(heightAt(p.x, p.z), target === 0 ? 0 : 712);
    }
  }
});
await test("cross the old west boundary from the fields, leave a path and resume there", () => {
  const p = { ...createWalker(), x: -44, z: 23 };
  const guide = roadWalk();
  for (let i = 0; i < 35; i++) {
    guide.step(p, { x: -1, z: 0 }, 0.1, 0, obstacles);
  }

  assert.ok(p.x < trailhead.x);
  assert.ok(paths.every((path) => path.nearest(p).gap > 15));
  assert.equal(restorePosition(JSON.stringify(p), obstacles).z, p.z);
  assert.notEqual(heightAt(-765, 200), heightAt(-765, -440));
  assert.ok(!passable(riverX(144), 144));
  for (const place of places) {
    assert.ok(passable(place.x, place.z), place.en);
  }
});
await test("actual rendered triangles and the walking surface agree across negative tile edges", () => {
  const material = new MeshBasicMaterial();
  for (const x of [-1040, -1008, 48]) {
    const geometry = groundMesh(x, -624);
    const mesh = new Mesh(geometry, material);
    for (const u of [0, 0.22, 0.88, 0.99999, 1]) {
      const a = x + tileSize * u;
      const z = -612.39;
      const ray = new Raycaster(new Vector3(a, 900, z), new Vector3(0, -1, 0));
      const hit = ray.intersectObject(mesh)[0];
      assert.ok(hit);
      assert.ok(Math.abs(hit.point.y - heightAt(a, z)) < 0.0001);
    }

    geometry.dispose();
  }

  material.dispose();
});
await test("a new branch can turn east, reconnect by coordinate and shorten a journey", () => {
  const a = { x: 3, z: 2 };
  const b = { x: 3, z: 12 };
  const c = { x: 13, z: 12 };
  const graph = network([
    polyline([a, { x: -12, z: 7 }, b, c]),
    polyline([{ ...a }, { ...b }]),
  ]);
  const route = graph.towards({ x: 9, z: 12 })(graph.nearest(a));
  assert.equal(route.remaining, 16);
  assert.deepEqual(route.waypoints().slice(-2), [b, { x: 9, z: 12 }]);
});
await test("distant terrain shares the entire near perimeter, reusing the buffer after travel", () => {
  const land = distantLand();
  const buffer = land.mesh.getAttribute("position");
  const r = tileSize * (tileRadius + 0.5);
  for (const p of [summit, trailhead, { x: 614, z: -720 }]) {
    land.update(p, "winter");
    assert.equal(land.mesh.getAttribute("position"), buffer);
    for (let i = 0; i < (8 * r) / spacing; i++) {
      const x = buffer.getX(i);
      const z = buffer.getZ(i);
      assert.equal(
        Math.max(
          Math.abs(x - Math.round(p.x / tileSize) * tileSize),
          Math.abs(z - Math.round(p.z / tileSize) * tileSize),
        ),
        r,
      );
      assert.ok(Math.abs(buffer.getY(i) - heightAt(x, z)) < 0.0001);
    }
  }

  land.mesh.dispose();
});
