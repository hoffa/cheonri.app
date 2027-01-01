import { test } from "node:test";
import assert from "node:assert/strict";
import { Group, Mesh, MeshLambertMaterial, type Object3D } from "three";
import {
  onTrail,
  regionAt,
  profile,
  trailhead,
  summit,
  patchLength,
  legs,
} from "../mountain.ts";
import { ridge } from "../ridge.ts";
import { createWalker } from "../walk.ts";
import { roadWalk, restorePosition } from "../travel.ts";
import { companionTrail } from "../companion.ts";
import { elevation } from "../crossings.ts";
import { obstacles } from "../layout.ts";

await test("walk from the courtyard to the summit and back with a pet", () => {
  for (const hz of [10, 60]) {
    const p = createWalker();
    const pet = companionTrail(p);
    const guide = roadWalk();
    for (const destination of [summit, 0]) {
      guide.start(destination);
      for (let i = 0; i < hz * 820 && guide.active; i++) {
        const y = elevation(p);
        guide.step(p, { x: 0, z: 0 }, 1 / hz, 0.8, obstacles);
        pet.follow(p, 1 / hz);
        assert.ok(Math.abs(elevation(p) - y) <= 0.17);
        assert.ok(Math.abs(elevation(p) - elevation(pet.follower)) < 1);
        if (p.x < trailhead) {
          assert.ok(onTrail(p));
        }
      }
      assert.ok(Math.abs(p.x - destination) < 0.2);
      assert.equal(elevation(p), destination === summit ? 712 : 0);
    }
  }
});

await test("manual walking stays on the ridge and reloads only valid positions", () => {
  const p = createWalker();
  p.x = trailhead;
  const manual = roadWalk();
  for (let i = 0; i < 10000; i++) {
    manual.step(p, { x: -1, z: 1 }, 0.1, 0, obstacles);
    assert.ok(onTrail(p));
  }
  assert.equal(p.x, summit);
  assert.deepEqual(restorePosition(JSON.stringify(p), obstacles), {
    ...p,
    distance: 0,
  });
  assert.deepEqual(
    restorePosition(JSON.stringify({ ...p, z: 7 }), obstacles),
    createWalker(),
  );
  for (const leg of legs) {
    assert.equal(leg.end % patchLength, 0);
    assert.equal(profile(leg.end).y, leg.height);
  }
});

await test("a bounded window disposes every evicted terrain buffer, including season swaps", () => {
  const group = new Group();
  const material = new MeshLambertMaterial();
  const place = ridge(group, material);
  let released = 0;
  function isMesh(object: Object3D): object is Mesh {
    return object instanceof Mesh;
  }
  const seen = new WeakSet<Mesh>();
  let built = 0;
  for (const season of ["spring", "winter"] as const) {
    for (let x = 0; x >= summit - patchLength; x -= patchLength) {
      place(x, season);
      if (x <= trailhead && x >= summit) {
        assert.ok(group.children.length > 0);
      }
      assert.ok(group.children.length <= 7);
      for (const mesh of group.children) {
        assert.ok(isMesh(mesh));
        if (!seen.has(mesh)) {
          seen.add(mesh);
          built++;
          mesh.geometry.addEventListener("dispose", () => {
            released++;
          });
        }
      }
      assert.equal(built - released, group.children.length);
    }
    place(summit, "winter");
  }
  place(0, "spring");
  assert.equal(built, released);
  assert.ok(built >= (2 * (trailhead - summit)) / patchLength);
  material.dispose();
});

await test("every named region can be reached directly and reproduced from its profile", () => {
  let previous = 0;
  for (const leg of legs) {
    const middle = (leg.end + previous) / 2;
    assert.equal(regionAt(middle), leg.region);
    assert.equal(profile(middle).z, leg.bend);
    assert.ok(leg.end > previous);
    previous = leg.end;
  }
  assert.equal(trailhead - summit, 2224);
});
