import test from "node:test";
import assert from "node:assert/strict";
import { archery, arrows } from "../simulation/archery.ts";
import { stitch, stitches, sewing } from "../simulation/sewing.ts";
import { sections, radius, clayOffset } from "../simulation/pottery.ts";
import { stations, practiceAt, obstacles } from "../layout.ts";
import { walkerRadius } from "../walk.ts";
await test("both sides of the wheel map back to the kept profile", () => {
  for (const part of sections) {
    for (const mark of [-85, -20, 0, 17, 85]) {
      const x = 240 * radius(part, mark);
      assert.equal(clayOffset(part, x), mark);
      assert.equal(clayOffset(part, -x), mark);
    }

    assert.equal(clayOffset(part, 300), 100);
  }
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
