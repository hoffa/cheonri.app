import { test } from "node:test";
import assert from "node:assert/strict";
import { streetAtlas } from "../architecture.ts";
import { sites, furnishings } from "../layout.ts";
import { houseGeometry } from "../hanok.ts";
import { fixtureGeometry } from "../furnishings.ts";

await test("street surfaces use an uploaded, opaque atlas with one UV per vertex", () => {
  const texture = streetAtlas();
  assert.ok(texture.version > 0);
  const pixels = texture.image.data;
  assert.ok(pixels.some((value) => value < 255));
  assert.ok(pixels.every((value, index) => index % 4 !== 3 || value === 255));
  for (const geometry of [
    fixtureGeometry(furnishings),
    ...Array.from(new Set(sites.map((s) => s.style)), (style) =>
      houseGeometry(style),
    ),
  ]) {
    const uv = geometry.getAttribute("uv");
    assert.equal(uv.count, geometry.getAttribute("position").count);
    assert.ok(uv.array.every((v) => v >= 0 && v <= 1));
    geometry.dispose();
  }

  texture.dispose();
});
