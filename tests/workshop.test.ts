import test from "node:test";
import assert from "node:assert/strict";
import { archery, arrows, trajectory } from "../simulation/archery.ts";
import { stitch, stitches, sewing } from "../simulation/sewing.ts";
import { wheel, rings, validProfile } from "../simulation/pottery.ts";
import { clayMesh } from "../clay-mesh.ts";
import { stations, practiceAt, obstacles } from "../layout.ts";
import { walkerRadius } from "../walk.ts";
await test("free shaping is symmetric, reversible and updates the same vertex buffer", () => {
  const clay = wheel();
  const mesh = clayMesh(48, rings);
  const position = mesh.geometry.getAttribute("position");
  const original = clay.profile;
  mesh.update(original);
  clay.down({ x: 60, y: 10 });
  clay.move({ x: 42, y: 10 });
  assert.notDeepEqual(clay.profile, original);
  clay.cancel();
  assert.deepEqual(clay.profile, original);
  for (const side of [-1, 1]) {
    clay.reset();
    clay.down({ x: side * 60, y: 10 });
    clay.up({ x: side * 42, y: 10 });
    assert.ok(clay.ready);
    assert.ok((clay.profile.radii[32] ?? 0) < 45);
    assert.ok((clay.profile.radii[0] ?? 0) > 55);
    mesh.update(clay.profile);
    assert.equal(mesh.geometry.getAttribute("position"), position);
    assert.ok(position.array.every(Number.isFinite));
    assert.ok(
      Math.abs(position.getZ(33 * 48) - (clay.profile.radii[32] ?? 0)) < 0.001,
    );
    assert.ok(validProfile(clay.profile));
  }

  mesh.geometry.dispose();
  assert.ok(
    !validProfile({
      height: 110,
      radii: Array.from({ length: rings }, () => NaN),
    }),
  );
});
await test("a full draw reduces drop and the flight path ends at the scored point", () => {
  const game = archery();
  const origin = { x: 0, y: 0 };
  game.down(origin);
  const initial = game.sight();
  game.tick(0.6);
  const full = game.sight();
  assert.equal(full.draw, 1);
  assert.ok(full.drop < initial.drop);
  game.up(origin);
  const shot = game.arrow;
  const launch = trajectory(shot, 0);
  const half = trajectory(shot, 0.5);
  const hit = trajectory(shot, 1);
  assert.deepEqual(hit, { x: shot.x, y: shot.y, z: 0 });
  assert.ok(half.z > 0 && half.z < launch.z);
  assert.ok(half.y < (launch.y + hit.y) / 2);
  game.tick(0.4);
  assert.deepEqual(game.shots, [shot]);
});
await test("an arrow lands where the sight was released and cannot be shot twice", () => {
  const game = archery();
  const origin = { x: 0, y: 0 };
  game.down(origin);
  game.cancel();
  game.up(origin);
  assert.equal(game.flight, 0);
  for (let i = 0; i < arrows; i++) {
    game.down(origin);
    game.tick(0.2);
    const sight = game.sight();
    game.up({ x: -sight.x, y: -sight.y });
    game.down(origin);
    game.up(origin);
    assert.equal(game.shots.length, i);
    game.tick(0.5);
    assert.equal(game.score, 10 * (i + 1));
  }

  game.down(origin);
  game.up(origin);
  game.tick(1);
  assert.equal(game.shots.length, arrows);
});
await test("needle follows the pattern in order and resumes after a broken stroke", () => {
  const game = sewing();
  game.down(stitch(0));
  game.move(stitch(1));
  game.move({ x: 0, y: 0 });
  assert.equal(game.needle, undefined);
  assert.equal(game.thread.length, 1);
  game.down(stitch(30));
  game.move(stitch(31));
  assert.equal(game.thread.length, 1);
  game.down(stitch(1));
  for (let i = 2; i <= stitches; i++) {
    game.move(stitch(i));
  }

  assert.equal(game.thread.length, stitches);
  assert.equal(game.score, 100);
});
await test("each station has an unobstructed approach and does not displace Mother at spawn", () => {
  assert.equal(practiceAt({ x: 0, z: 0 }), undefined);
  for (const s of stations) {
    const p = { x: s.x, z: s.z - 1.4 };
    assert.equal(practiceAt(p), s.kind);
    assert.equal(practiceAt(p, { x: p.x + 0.6, z: p.z }), undefined);
    assert.equal(practiceAt(p, { x: p.x + 1.8, z: p.z }), s.kind);
    assert.ok(
      obstacles.every(
        (o) =>
          Math.abs(o.x - p.x) > walkerRadius + o.halfX ||
          Math.abs(o.z - p.z) > walkerRadius + o.halfZ,
      ),
    );
  }
});
