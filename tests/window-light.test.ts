import { test } from "node:test";
import assert from "node:assert/strict";
import { houseGeometry } from "../hanok.ts";
import { windowLight, type Pane } from "../window-light.ts";
import { lamplight } from "../lanterns.ts";
import { BufferAttribute } from "three";

await test("only paper brightens, repeated night frames skip uploads, dawn restores every tint", () => {
  for (const style of ["giwa", "choga", "shop"] as const) {
    const panes: Pane[] = [];
    const geometry = houseGeometry(style, panes);
    const colors = geometry.getAttribute("color");
    assert.ok(colors instanceof BufferAttribute);
    const before = colors.array.slice();
    const illuminate = windowLight(geometry, panes);
    const paper = new Set<number>();
    for (const pane of panes) {
      for (let i = pane.start; i < pane.start + pane.count; i++) {
        paper.add(i);
      }
    }

    assert.ok(paper.size > 0);
    illuminate(lamplight(17.5 * 60));
    const dusk = colors.array.slice();
    const duskVersion = colors.version;
    illuminate(lamplight(17.5 * 60 + 0.1));
    assert.equal(colors.version, duskVersion);
    illuminate(lamplight(21 * 60));
    const version = colors.version;
    for (let i = 0; i < colors.count; i++) {
      if (paper.has(i)) {
        assert.ok(colors.getX(i) > (dusk[i * 3] ?? Infinity));
      } else {
        assert.equal(colors.getX(i), before[i * 3]);
      }
    }

    illuminate(lamplight(22 * 60));
    assert.equal(colors.version, version);
    illuminate(lamplight(8 * 60));
    assert.deepEqual(colors.array, before);
    geometry.dispose();
  }
});
