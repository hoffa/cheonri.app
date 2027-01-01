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
