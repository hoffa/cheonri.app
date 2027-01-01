import test from "node:test";
import assert from "node:assert/strict";
import { createWalker, walk } from "../walk.ts";

await test("diagonal walking covers the same distance across frame rates", () => {
  for (const frames of [30, 60, 120]) {
    const p = createWalker();
    for (let i = 0; i < frames; i++) {
      walk(p, { x: 1, z: -1 }, 1 / frames);
    }

    assert.ok(Math.abs(Math.hypot(p.x, p.z) - 3.5) < 1e-9);
    assert.ok(p.x > 0 && p.z < 0);
  }
});

await test("a short drag walks slowly and release preserves position and facing", () => {
  const p = createWalker();
  walk(p, { x: -0.5, z: 0 }, 1);
  assert.equal(p.x, -1.75);
  assert.equal(p.facing, -Math.PI / 2);
  const stopped = { ...p };
  assert.equal(walk(p, { x: 0, z: 0 }, 1), false);
  assert.deepEqual(p, stopped);
});

await test("screen forward follows a quarter turn, and orbiting alone leaves the player alone", () => {
  const p = createWalker();
  const before = { ...p };
  walk(p, { x: 0, z: 0 }, 1, Math.PI / 2);
  assert.deepEqual(p, before);
  walk(p, { x: 0, z: -1 }, 1, Math.PI / 2);
  assert.equal(p.x, -3.5);
  assert.ok(Math.abs(p.z) < 1e-9);
  walk(p, { x: 1, z: 0 }, 1, Math.PI / 2);
  assert.ok(Math.abs(p.z + 3.5) < 1e-9);
});

await test("camera-relative movement preserves partial speed at any angle", () => {
  for (const yaw of [-1.6, 0.8, Math.PI, Math.PI * 2]) {
    const p = createWalker();
    walk(p, { x: 0, z: -0.5 }, 1, yaw);
    assert.ok(Math.abs(Math.hypot(p.x, p.z) - 1.75) < 1e-9);
    assert.ok(Math.abs(Math.sin(p.facing - yaw)) < 1e-9);
  }
});
