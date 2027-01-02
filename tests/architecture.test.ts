import { BufferAttribute, Triangle, Vector3, Vector2 } from "three";
import { deck } from "../pavilion.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { streetAtlas } from "../architecture.ts";
import {
  homeJars,
  kiln,
  stand,
  houses,
  sites,
  furnishings,
} from "../layout.ts";
import { houseGeometry, pavilionDeck } from "../hanok.ts";
import { fixtureBatch } from "../furnishings.ts";

await test("street surfaces use an uploaded, opaque atlas with one UV per vertex", () => {
  const texture = streetAtlas();
  assert.ok(texture.version > 0);
  const pixels = texture.image.data;
  assert.ok(pixels.some((value) => value < 255));
  assert.ok(pixels.every((value, index) => index % 4 !== 3 || value === 255));
  for (const geometry of [
    fixtureBatch(furnishings).geometry,
    pavilionDeck(),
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

await test("the patterned surface spans the full pavilion at walking height", () => {
  const floor = pavilionDeck();
  const positions = floor.getAttribute("position");
  const uv = floor.getAttribute("uv");
  const point = (i: number) => new Vector3().fromBufferAttribute(positions, i);
  const texel = (i: number) => new Vector2(uv.getX(i), uv.getY(i));
  let area = 0;
  for (let i = 0; i < positions.count; i += 3) {
    // The table and cushions have downward faces resting on this plane.
    if (
      floor.getAttribute("normal").getY(i) < 0.99 ||
      Math.abs(positions.getY(i) - deck) > 1e-6
    ) {
      continue;
    }

    const a = texel(i);
    assert.notEqual(
      texel(i + 1)
        .sub(a)
        .cross(texel(i + 2).sub(a)),
      0,
    );
    area += new Triangle(point(i), point(i + 1), point(i + 2)).getArea();
  }

  const { width, depth } = houses.jeongja;
  assert.ok(Math.abs(area - width * depth) < 1e-5);
  floor.dispose();
});

await test("the kiln advances only its six UVs on a frame change and wraps cleanly", () => {
  const { geometry, animate } = fixtureBatch([homeJars, kiln, stand]);
  assert.ok(animate);
  const uv = geometry.getAttribute("uv");
  assert.ok(uv instanceof BufferAttribute);
  const start = uv.array.slice();
  const version = uv.version;
  animate(0.1);
  assert.equal(uv.version, version);
  animate(0.18);
  assert.equal(uv.version, version + 1);
  assert.equal(uv.array.filter((v, i) => v !== start[i]).length, 6);
  assert.equal(uv.updateRanges.length, 1);
  assert.equal(uv.updateRanges[0]?.count, 12);
  animate(8 / 6);
  assert.deepEqual(uv.array, start);
  geometry.dispose();
  const still = fixtureBatch([stand]);
  assert.equal(still.animate, undefined);
  still.geometry.dispose();
});
