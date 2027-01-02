import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { PNG } from "pngjs";
import { appearanceOptions, decodeLook, initialLook } from "../appearance.ts";
import { en } from "../locales/en.ts";
import { ko } from "../locales/ko.ts";
import {
  icons,
  iconColumns,
  shelves,
  equip,
  equipped,
  pages,
} from "../wardrobe-stock.ts";
import { headSurface } from "../scalp.ts";

await test("each item has a unique identity and resolves to one card after saving", () => {
  assert.equal(new Set(icons.map(({ item }) => item.id)).size, icons.length);
  assert.deepEqual(
    pages.flatMap((page) => [...page.racks]).sort(),
    Object.keys(shelves).sort(),
  );
  for (const shelf of Object.values(shelves)) {
    for (const messages of [en, ko]) {
      const labels = shelf.items.map((item) => item.label(messages));
      assert.equal(new Set(labels).size, labels.length, shelf.name);
    }

    for (const item of shelf.items) {
      const look = equip(initialLook, item);
      const restored = decodeLook(JSON.stringify(look));
      assert.deepEqual(
        shelf.items
          .filter((other) => equipped(restored, other))
          .map((other) => other.id),
        [item.id],
      );
    }
  }
});

await test("the generated sheet has a visible thumbnail for every wearable item", () => {
  const sheet = PNG.sync.read(readFileSync("wardrobe-icons.png"));
  const size = sheet.width / iconColumns;
  assert.equal(sheet.height, Math.ceil(icons.length / iconColumns) * size);
  icons.forEach(({ item }, index) => {
    const left = (index % iconColumns) * size;
    const top = Math.floor(index / iconColumns) * size;
    let pixels = 0;
    let minX = size;
    let minY = size;
    let maxX = 0;
    let maxY = 0;
    for (let y = top; y < top + size; y++) {
      for (let x = left; x < left + size; x++) {
        if (sheet.data.readUInt8((y * sheet.width + x) * 4 + 3) > 0) {
          pixels++;
          minX = Math.min(minX, x - left);
          maxX = Math.max(maxX, x - left);
          minY = Math.min(minY, y - top);
          maxY = Math.max(maxY, y - top);
        }
      }
    }

    if (pixels > 0) {
      assert.ok(Math.abs(minX + maxX - (size - 1)) <= 1, item.id);
      assert.ok(Math.abs(minY + maxY - (size - 1)) <= 1, item.id);
    }

    const blank = ["coat.none", "wrap.none", "waist.none"].includes(item.id);
    assert.equal(pixels > 0, !blank, item.id + " — run npm run icons");
  });
});

await test("short hair changes scalp colour without moving the head surface", () => {
  const bare = headSurface({ ...initialLook, hair: "shaved" });
  for (const hair of ["balding", "crop"] as const) {
    const style = headSurface({ ...initialLook, hair });
    assert.deepEqual(
      style.getAttribute("position").array,
      bare.getAttribute("position").array,
    );
    assert.notDeepEqual(
      style.getAttribute("color").array,
      bare.getAttribute("color").array,
    );
    style.dispose();
  }

  bare.dispose();
});

await test("one card per haircut preserves the chosen hair colour", () => {
  assert.equal(shelves.hair.items.length, appearanceOptions.hair.length);
  for (const hairColor of appearanceOptions.hairColor) {
    for (const item of shelves.hair.items) {
      const look = equip({ ...initialLook, hairColor }, item);
      assert.equal(look.hairColor, hairColor);
      assert.ok(equipped(look, item));
    }
  }
});
