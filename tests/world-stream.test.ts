import { routeProfile } from "../route-profile.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { worldStream } from "../world-stream.ts";
await test("a two-dimensional map loads only nearby cells, even across million-cell jumps", () => {
  let live = 0;
  let builds = 0;
  let queries = 0;
  const cells = new Set<string>();
  const stream = worldStream(
    {
      radius: { x: 2, z: 2 },
      contains: () => {
        queries++;
        return true;
      },
    },
    (x, z, season: string) => {
      builds++;
      assert.ok(++live <= 25);
      const id = [x, z, season].join("/");
      assert.ok(!cells.has(id));
      cells.add(id);
      return id;
    },
    (id) => {
      assert.ok(cells.delete(id));
      live--;
    },
  );
  stream.update(0, 0, "summer");
  stream.update(0, 0, "summer");
  assert.equal(queries, 25);
  stream.update(0, 1, "summer");
  assert.equal(builds, 30);
  for (let i = 1; i <= 100; i++) {
    stream.update(i * 1000000, -i * 1000000, "summer");
    assert.equal(cells.size, 25);
  }
  assert.equal(queries, 102 * 25);
  stream.update(100000000, -100000000, "winter");
  assert.ok(cells.has("100000000/-100000000/winter"));
  stream.clear();
  assert.equal(cells.size, 0);
});

await test("sample a long rolling route in either direction without walking earlier legs", () => {
  const legs = Array.from({ length: 10000 }, (_, i) => ({
    end: (i + 1) * 16,
    height: i % 2 === 0 ? 8 : 0,
    bend: -3,
  }));
  const route = routeProfile(legs);
  assert.equal(route.length, 160000);
  assert.deepEqual(route.sample(route.length - 8), { z: -3, y: 4 });
  assert.equal(route.sample(16).y, 8);
  assert.equal(route.sample(-1).y, 0);
  assert.equal(route.sample(200000).y, 0);
  assert.throws(() => routeProfile([...legs, { end: 15, height: 1, bend: 1 }]));
});
