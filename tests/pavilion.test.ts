import assert from "node:assert/strict";
import { test } from "node:test";
import { houses, pavilions } from "../buildings.ts";
import { deck, stairs, tableZ } from "../pavilion.ts";
import { pavilionDeck } from "../hanok.ts";
import { elevation } from "../crossings.ts";
import { companionTrail } from "../companion.ts";
import { createWalker, walk } from "../walk.ts";
import { restorePosition } from "../travel.ts";
import { obstacles } from "../layout.ts";

await test("enter each jeongja by the stairs, stop at the tea table and walk back down", () => {
  assert.ok(pavilions.length);
  for (const site of pavilions) {
    const { frontX: x, frontZ: z } = site;
    const p = { ...createWalker(), x: site.x + x * 4, z: site.z + z * 4 };
    const pet = companionTrail(p);
    for (const sign of [-1, 1]) {
      for (let i = 0; i < 80; i++) {
        const before = elevation(p);
        walk(p, { x: x * sign, z: z * sign }, 1 / 60, 0, obstacles);
        pet.follow(p, 1 / 60);
        const change = elevation(p) - before;
        assert.ok(Math.abs(change) < 0.023 && change * sign <= 1e-8);
      }

      if (sign < 0) {
        assert.equal(elevation(p), deck);
        assert.equal(elevation(pet.follower), deck);
        assert.ok(
          Math.abs((p.x - site.x) * x + (p.z - site.z) * z - tableZ - 0.935) <
            1e-6,
        );
        assert.equal(restorePosition(JSON.stringify(p), obstacles).z, p.z);
        const across = { ...p };
        walk(across, { x: z, z: -x }, 1, 0, obstacles);
        assert.equal(elevation(across), deck);
        assert.ok(
          Math.abs(across.x - site.x) < site.halfX &&
            Math.abs(across.z - site.z) < site.halfZ,
        );
        const resumed = companionTrail(across, obstacles);
        assert.equal(elevation(resumed.follower), deck);
        walk(across, { x, z }, 1, 0, obstacles);
        assert.equal(elevation(across), deck);
      } else {
        assert.equal(elevation(p), 0);
        // Give the companion room to clear the steps before the well.
        for (let i = 0; i < 40; i++) {
          walk(p, { x: z, z: -x }, 1 / 60, 0, obstacles);
          pet.follow(p, 1 / 60);
        }

        assert.equal(elevation(pet.follower), 0);
      }
    }
  }
});
await test("rendered step tops and walking heights meet at every tread centre", () => {
  const floor = pavilionDeck();
  const positions = floor.getAttribute("position");
  const heights = new Set<number>();
  for (let i = 0; i < positions.count; i++) {
    heights.add(positions.getY(i));
  }

  for (const site of pavilions) {
    for (let i = 0; i < stairs.count; i++) {
      const z = houses.jeongja.depth / 2 + (i + 0.5) * stairs.tread;
      const height = elevation({
        x: site.x + site.frontX * z,
        z: site.z + site.frontZ * z,
      });
      assert.ok(heights.has(Math.fround(height)));
      assert.ok(Math.abs(height - (stairs.count - i) * stairs.rise) < 1e-7);
    }
  }

  floor.dispose();
});
