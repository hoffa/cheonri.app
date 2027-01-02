import { test } from "node:test";
import assert from "node:assert/strict";
import { Vector3 } from "three";
import { opening, limits, orbitControls, followCamera } from "../orbit.ts";
import { worldSize, pixelsPerMetre, portraitSize } from "../pixels.ts";
import { heightAt } from "../terrain.ts";
import { places } from "../content/landscape.ts";
import { renderBudgets } from "./render-budgets.ts";

await test("drag, zoom, temporary landscape and reset preserve separate requests", () => {
  const orbit = orbitControls();
  orbit.drag(75, 900, 400, 700);
  orbit.zoom(99);
  assert.equal(orbit.target.pitch, limits.low);
  assert.equal(orbit.target.scale, limits.wide);
  const prior = { ...orbit.target };
  assert.ok(orbit.landscape(-2));
  orbit.drag(-60, -920, 400, 700);
  orbit.zoom(0.01);
  assert.equal(orbit.target.pitch, limits.high);
  assert.equal(orbit.target.scale, limits.close);
  assert.ok(!orbit.landscape(1));
  assert.deepEqual(orbit.target, prior);
  orbit.landscape(2);
  orbit.reset();
  assert.deepEqual(orbit.target, opening);
});
await test("projection keeps the same pixel scale across device shapes at matching zoom", () => {
  const rig = followCamera();
  for (const aspect of [16 / 9, 390 / 844, 1, 21 / 9, 9 / 21]) {
    const { width, height } = worldSize(aspect);
    assert.ok(width * height <= renderBudgets.framePixels);
    for (const scale of [1, limits.wide, limits.close]) {
      const request = { ...opening, scale };
      for (let i = 0; i < 80; i++) {
        rig.advance(request, 1 / 60, aspect, "walk");
      }

      rig.place({ x: 0, z: 0 }, aspect);
      const origin = new Vector3(0, 1.35, 0);
      const right = new Vector3(1, 0, 0).applyQuaternion(rig.camera.quaternion);
      const a = origin.clone().project(rig.camera);
      const b = origin.add(right).project(rig.camera);
      assert.ok(
        Math.abs(((b.x - a.x) * width) / 2 - pixelsPerMetre / scale) < 0.2,
      );
    }
  }
});

await test("portrait pixels occupy the same screen space as village pixels", () => {
  for (const [width, height, side] of [
    [390, 844, 251],
    [1280, 720, 386],
    [844, 390, 350],
    [1920, 1080, 386],
  ] as const) {
    const screenPixel = height / worldSize(width / height).height;
    const size = portraitSize(width, height, side);
    assert.ok(Math.abs(size * screenPixel - side) <= screenPixel / 2);
    assert.ok(size * size <= renderBudgets.framePixels);
  }
});

await test("temporary framing eases back to the exact requested orbit", () => {
  const rig = followCamera();
  const request = { ...opening, yaw: Math.PI * 2 - 0.2, pitch: limits.low };
  const first = rig.advance(request, 1 / 60, 1, "walk");
  assert.ok(first.moving && Math.sin(first.yaw) < Math.sin(opening.yaw));
  for (const focus of ["walk", "talk", "meal", "walk"] as const) {
    for (let i = 0; i < 80; i++) {
      rig.advance(request, 1 / 60, 1, focus);
    }

    assert.ok(!rig.advance(request, 1 / 60, 1, focus).moving);
    rig.place({ x: 0, z: 0 }, 1);
    if (focus === "walk") {
      assert.equal(rig.camera.view?.offsetY, 0);
      assert.ok(
        Math.abs(
          Math.atan2(rig.camera.position.x, rig.camera.position.z) + 0.2,
        ) < 1e-6,
      );
    } else {
      assert.ok((rig.camera.view?.offsetY ?? 0) > 0);
    }
  }
});
await test("a low, wide camera clears the ground in every direction at survey stops", () => {
  const rig = followCamera();
  for (const p of places) {
    for (let i = 0; i < 8; i++) {
      const request = {
        yaw: (i * Math.PI) / 4,
        scale: limits.wide,
        pitch: limits.low,
      };
      for (let j = 0; j < 10; j++) {
        rig.advance(request, 0.1, 1, "walk");
      }

      rig.place(p, 1);
      const { x, y, z } = rig.camera.position;
      assert.ok(y + heightAt(p.x, p.z) > heightAt(p.x + x, p.z + z) + 0.8);
    }
  }
});

await test("a sustained sideways drag gently turns the view without bending the walk", () => {
  for (const fps of [20, 60, 120]) {
    const orbit = orbitControls();
    const rig = followCamera();
    let yaw = opening.yaw;
    for (let frame = 0; frame < fps * 5; frame++) {
      const steering = orbit.steering(yaw);
      assert.equal(steering, opening.yaw);
      const before = orbit.target.yaw;
      orbit.follow("drag", yaw, steering + Math.PI / 2, 1 / fps);
      if (frame < fps) {
        assert.equal(orbit.target.yaw, opening.yaw);
      }

      assert.ok(
        Math.abs(before - orbit.target.yaw) <= Math.PI / 9 / fps + 1e-9,
      );
      yaw = rig.advance(orbit.target, 1 / fps, 1, "walk").yaw;
    }

    assert.ok(
      Math.abs(orbit.target.yaw - opening.yaw + (25 * Math.PI) / 180) < 1e-8,
    );

    const stopped = orbit.target.yaw;
    orbit.follow(undefined, yaw, 0, 0.1);
    assert.equal(orbit.target.yaw, stopped);
    // Thumb rests in the dead zone without ending the gesture, then extends.
    assert.equal(orbit.steering(yaw), opening.yaw);
    orbit.follow("drag", yaw, opening.yaw + Math.PI / 2, 1 / fps);
    assert.equal(orbit.steering(yaw), opening.yaw);
    orbit.release();
    assert.equal(orbit.steering(yaw), yaw);
  }
});

await test("guided travel respects manual control, landscape and the shortest arc", () => {
  const orbit = orbitControls();

  function follow(seconds: number) {
    for (let i = 0; i < seconds * 60; i++) {
      orbit.follow("route", orbit.target.yaw, Math.PI - 0.9, 1 / 60);
    }
  }

  follow(2);
  assert.ok(orbit.target.yaw < opening.yaw);
  orbit.drag(-15, 0, 400, 500);
  const manual = orbit.target.yaw;
  follow(3);
  assert.equal(orbit.target.yaw, manual);
  orbit.landscape(0.8);
  follow(10);
  assert.equal(orbit.target.yaw, 0.8);
});
