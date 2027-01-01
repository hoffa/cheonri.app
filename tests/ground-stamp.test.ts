import assert from "node:assert/strict";
import { test } from "node:test";
import * as T from "three";
import { groundStamp } from "../ground-stamp.ts";
import { heightAt, detailReach } from "../terrain.ts";
import { pineBridge, bridgeStep } from "../crossings.ts";
import { pavilions } from "../buildings.ts";
import { pavilionStep } from "../pavilion.ts";
import { outlook } from "../horizon.ts";
import { radialMask } from "../contact.ts";

await test("moving footprints follow both ground triangles across a hillside seam and reuse buffers", () => {
  for (const radius of [0.45, 0.73, 3.05]) {
    const patch = groundStamp(radius, new T.MeshBasicMaterial());
    const geometry = patch.mesh.geometry;
    const pos = geometry.getAttribute("position");
    const uv = geometry.getAttribute("uv");
    const index = geometry.index;
    assert.ok(index && pos instanceof T.BufferAttribute);
    for (const x of [-1110.001, -1110, -1109.999, -1118.2]) {
      const z = -543.25;
      patch.place(x, z);
      assert.equal(geometry.getAttribute("position"), pos);
      const version: number = pos.version;
      patch.place(x, z);
      assert.equal(pos.version, version);
      assert.ok(
        geometry.drawRange.count > 0 && geometry.drawRange.count <= index.count,
      );
      for (let i = 0; i < geometry.drawRange.count; i += 3) {
        let a = 0;
        let b = 0;
        let y = 0;
        for (let j = i; j < i + 3; j++) {
          const k = index.getX(j);
          a += pos.getX(k) / 3;
          b += pos.getZ(k) / 3;
          y += pos.getY(k) / 3;
          assert.ok(
            Math.abs(x + 2 * radius * (uv.getX(k) - 0.5) - pos.getX(k)) <
              0.00001,
          );
          assert.ok(
            Math.abs(z - 2 * radius * (uv.getY(k) - 0.5) - pos.getZ(k)) <
              0.00001,
          );
        }

        assert.ok(Math.abs(y - heightAt(a, b) - 0.016) < 0.0001);
      }
    }
  }
});

await test("a lamp reaches each stair top at both pavilion orientations and on the bridge", () => {
  const patch = groundStamp(3.05, new T.MeshBasicMaterial());

  function check(x: number, z: number, y: number) {
    patch.place(x, z);
    const g = patch.mesh.geometry;
    const pos = g.getAttribute("position");
    let covered = false;
    for (let i = 0; i < (g.drawRange.count / 6) * 4; i += 4) {
      if (
        pos.getX(i) <= x &&
        x <= pos.getX(i + 3) &&
        pos.getZ(i) <= z &&
        z <= pos.getZ(i + 3) &&
        Math.abs(pos.getY(i) - y - 0.016) < 0.00001
      ) {
        covered = true;
      }
    }

    assert.ok(covered);
  }

  for (const site of pavilions) {
    const { z, y } = pavilionStep(1);
    check(site.x + site.frontX * z, site.z + site.frontZ * z, y);
  }

  const { x, y } = bridgeStep(pineBridge, 3);
  check(pineBridge.x - x, pineBridge.z, y);
});

await test("banded masks clamp to transparent outside the light pool", () => {
  const mask = radialMask([255, 160, 80]);
  const { data, width } = mask.image;
  const tones = new Set<number>();
  for (let i = 3; i < data.length; i += 4) {
    const value = data[i] ?? -1;
    tones.add(value);
    const x = Math.floor(i / 4) % width;
    const y = Math.floor(i / 4 / width);
    if (x === 0 || x === width - 1 || y === 0 || y === width - 1) {
      assert.equal(value, 0);
    }
  }

  assert.deepEqual(tones, new Set([0, 80, 160, 255]));
});
await test("fog preserves the foreground at any zoom and lifts at high elevations", () => {
  const scene = new T.Scene();
  const group = new T.Group();
  const camera = new T.PerspectiveCamera();
  const update = outlook(scene, group, new T.Color());
  for (const zoom of [10, 55]) {
    camera.position.set(0, 0, zoom);
    group.position.y = 0;
    update(false, { x: 0, z: 0 }, "spring", camera);
    const mist = scene.fog;
    assert.ok(mist instanceof T.Fog);
    assert.ok(mist.near > zoom && mist.near < zoom + detailReach);
    assert.ok(
      mist.far > zoom + detailReach && mist.far < zoom + 2 * detailReach,
    );
    group.position.y = -600;
    update(false, { x: 0, z: 0 }, "winter", camera);
    assert.ok(mist.far > zoom + 1000);
  }
});
