import { test } from "node:test";
import assert from "node:assert/strict";
import { Group, MeshLambertMaterial, Ray } from "three";
import { temple, templeCourt, courtPines } from "../content/temple.ts";
import { heightAt } from "../terrain.ts";
import { passable } from "../landscape.ts";
import { sceneryLayer } from "../visibility.ts";
import { templePart, templeScenery } from "../temple.ts";

await test("the west trail enters a level temple court between the stone lamps", () => {
  const { x, z } = temple;
  for (let offset = 6; offset >= -0.8; offset -= 0.2) {
    assert.ok(passable(x, z + offset));
    assert.ok(Math.abs(heightAt(x, z + offset) - heightAt(x, z)) < 1e-6);
  }

  for (const part of templeCourt) {
    assert.ok(!passable(x + part.x, z + part.z));
    assert.ok(
      Math.abs(heightAt(x + part.x, z + part.z) - heightAt(x, z)) < 1e-6,
    );
  }

  for (const pine of courtPines) {
    assert.ok(!passable(pine.x, pine.z));
  }
});

await test("temple meshes are released when leaving the mountain and restored on return", () => {
  const group = new Group();
  const material = new MeshLambertMaterial();
  const view = templeScenery(sceneryLayer(group), material);
  for (const strength of [0, 1]) {
    view.light(strength);
    view.place(temple, new Ray(), 0.1);
    assert.equal(group.children.length, templeCourt.length);
    view.place({ x: 0, z: 0 }, new Ray(), 0.1);
    assert.equal(group.children.length, 0);
  }

  material.dispose();
});

await test("granite faces use local texture coordinates alongside solid trim", () => {
  const { geometry } = templePart("pagoda");
  const uv = geometry.getAttribute("uv");
  assert.equal(uv.count, geometry.getAttribute("position").count);
  assert.ok(uv.array.every((n) => n >= 0 && n <= 1));
  assert.ok(new Set(uv.array).size > 4);
  geometry.dispose();
});
