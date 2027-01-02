import { distantLand } from "../horizon.ts";
import { distance, network, polyline } from "../paths.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { Vector3, Mesh, Raycaster, MeshBasicMaterial } from "three";
import {
  vertexHeight,
  heightAt,
  tileRadius,
  tileSize,
  riverX,
} from "../terrain.ts";
import { groundMesh, firstCoarseStep } from "../ground-mesh.ts";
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
    assert.ok(passable(place.x, place.z), place.name.en);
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
await test("world-anchored terrain levels cover the window once and reuse their buffers", () => {
  const land = distantLand();
  let previousEdge = tileSize * (tileRadius + 1);
  for (const { start, reach, half, step } of land.levels) {
    assert.ok(start >= previousEdge);
    assert.ok(start < reach);
    assert.ok(reach <= half - step);
    previousEdge = half + step;
  }

  const buffers = land.levels.map((level) =>
    level.mesh.getAttribute("position"),
  );
  for (const p of [
    summit,
    trailhead,
    { x: 614, z: -720 },
    { x: -1296.01, z: -688.01 },
    { x: -1616.01, z: -745 },
    { x: -1615.99, z: -745 },
  ]) {
    land.update(p, "winter");
    let inner = tileSize * (tileRadius + 0.5);
    for (const [i, level] of land.levels.entries()) {
      const { step, mesh, half } = level;
      const positions = mesh.getAttribute("position");
      assert.equal(positions, buffers[i]);
      assert.equal(
        (mesh.drawRange.count / 6) * step ** 2,
        4 * (half ** 2 - inner ** 2),
      );
      for (let j = 0; j < positions.count; j++) {
        const x = positions.getX(j);
        const z = positions.getZ(j);
        assert.equal(Math.abs(x % step) + Math.abs(z % step), 0);
        assert.ok(Math.abs(positions.getY(j) - vertexHeight(x, z)) < 0.0001);
      }

      inner = half;
    }
  }

  for (const level of land.levels) {
    level.mesh.dispose();
  }
});
await test("transition vertices meet the next coarser triangle at negative coordinates", () => {
  const mesh = groundMesh(-1648, -752);
  const vertices = mesh.getAttribute("position");
  const coarse = mesh.getAttribute("coarse");
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i);
    const z = vertices.getZ(i);
    const step = firstCoarseStep;
    const a = Math.floor(x / step) * step;
    const b = Math.floor(z / step) * step;
    const u = (x - a) / step;
    const v = (z - b) / step;
    const h =
      vertexHeight(a, b) * Math.max(0, 1 - u - v) +
      vertexHeight(a + step, b) * Math.min(u, 1 - v) +
      vertexHeight(a, b + step) * Math.min(v, 1 - u) +
      vertexHeight(a + step, b + step) * Math.max(0, u + v - 1);
    assert.ok(Math.abs(coarse.getW(i) - h) < 0.0001);
  }

  mesh.dispose();
});
