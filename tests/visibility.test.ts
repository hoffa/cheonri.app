import { test } from "node:test";
import assert from "node:assert/strict";
import { MeshLambertMaterial } from "three";
import { occlusionFade } from "../visibility.ts";

await test("obstructions fade independently, reverse continuously and return to the opaque batch", () => {
  const solid = new MeshLambertMaterial();
  const a = occlusionFade(solid);
  const b = occlusionFade(solid);
  const half = a(true, 0.1);
  assert.ok(half.opacity > 0.5 && half.opacity < 0.6);
  const low = b(true, 0.2);
  assert.ok(Math.abs(low.opacity - 0.105) < 1e-6);
  assert.notEqual(half, low);
  const before = half.opacity;
  assert.ok(a(false, 0.01).opacity > before);
  assert.equal(b(true, 0.01).opacity, low.opacity);
  assert.equal(a(false, 0.32), solid);
  assert.equal(solid.opacity, 1);
  assert.equal(solid.depthWrite, true);
});
await test("fade timing is independent of frame rate", () => {
  const solid = new MeshLambertMaterial();
  for (const hz of [20, 60, 120]) {
    const fade = occlusionFade(solid);
    for (let i = 0; i < hz / 10; i++) {
      fade(true, 1 / hz);
    }

    assert.ok(Math.abs(fade(true, 0).opacity - 0.5525) < 1e-6);
  }
});
