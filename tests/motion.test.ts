import { test } from "node:test";
import assert from "node:assert/strict";
import { Frustum, OrthographicCamera } from "three";
import { turn, visibleMotion } from "../motion.ts";

await test("only walking residents in or entering the camera view request active frames", () => {
  const camera = new OrthographicCamera(-5, 5, 4, -4, 0.1, 20);
  const frustum = new Frustum().setFromProjectionMatrix(
    camera.projectionMatrix,
  );
  const active = visibleMotion(frustum);
  assert.ok(active({ x: 0, z: -2 }, true));
  assert.ok(active({ x: 5.5, z: -2 }, true));
  assert.ok(!active({ x: 0, z: -2 }, false));
  assert.ok(!active({ x: 14, z: -2 }, true));
  assert.ok(!active({ x: 0, z: 5 }, true));
});
await test("resident turns are bounded by time and take the short path", () => {
  assert.ok(Math.abs(turn(3.1, -3.1, 0.1) - (2 * Math.PI - 3.1)) < 1e-9);
  let angle = 0;
  for (let i = 0; i < 3; i++) {
    angle = turn(angle, 2, 1 / 60);
  }

  assert.equal(angle, turn(0, 2, 1 / 20));
});
