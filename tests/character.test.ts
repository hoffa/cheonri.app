import { paint } from "../paint.ts";
import { appearanceMap, faceStart, height } from "../appearance-map.ts";
import { renderBudgets } from "./render-budgets.ts";
import { Mesh, InstancedMesh, type Object3D } from "three";
import test from "node:test";
import assert from "node:assert/strict";
import { walker } from "../character.ts";

import {
  appearanceOptions,
  customize,
  type Appearance,
  initialLook,
  decodeLook,
  patterns,
  hats,
} from "../appearance.ts";

function isMesh(part: Object3D): part is Mesh {
  return part instanceof Mesh;
}

function checkBudget(body: Object3D) {
  let draws = 0;
  let triangles = 0;
  body.traverse((part) => {
    if (!isMesh(part)) {
      return;
    }

    draws++;
    const count =
      part.geometry.index?.count ??
      part.geometry.getAttribute("position").count;
    triangles += (count / 3) * (part instanceof InstancedMesh ? part.count : 1);
  });
  assert.ok(
    draws <= renderBudgets.characterDraws,
    `${String(draws)} character draw calls`,
  );
  assert.ok(
    triangles <= renderBudgets.characterTriangles,
    `${String(triangles)} character triangles`,
  );
}

await test("restore valid choices independently when an item is retired or a save is broken", () => {
  assert.deepEqual(decodeLook("{"), initialLook);
  assert.deepEqual(decodeLook(null), initialLook);
  assert.deepEqual(
    decodeLook('{"hair":"short","skin":"toString","bottom":"retired"}'),
    { ...initialLook, hair: "short" },
  );
});

await test("legacy bottom IDs restore the original cut and dye", () => {
  assert.deepEqual(decodeLook('{"bottom":"cloud"}'), {
    ...initialLook,
    cut: "pants",
    pants: "cloud",
  });
  assert.deepEqual(decodeLook('{"bottom":"iris"}'), {
    ...initialLook,
    skirt: "iris",
  });
});
for (const cut of ["skirt", "pants"] as const) {
  for (const pattern of patterns) {
    for (const hair of ["bun", "twin", "short", "sangtu"] as const) {
      await test(
        cut +
          " " +
          pattern +
          " with " +
          hair +
          " keeps independent feet within budget",
        () => {
          for (const hat of hats) {
            for (const ornament of [
              "none",
              "norigae",
              "pouch",
              "jangdo",
            ] as const) {
              const look = {
                ...initialLook,
                cut,
                norigae: "butterfly" as const,
                brows: "arched" as const,
                lips: "crimson" as const,
                cheeks: "yeonji" as const,
                jacketPattern: pattern,
                skirtPattern: pattern,
                pantsPattern: pattern,
                hair,
                hat,
                ornament,
              };
              assert.deepEqual(decodeLook(JSON.stringify(look)), look);
              const { body, feet, dispose } = walker(look);
              checkBudget(body);
              assert.equal(new Set(feet).size, 2);
              for (const foot of feet) {
                assert.equal(foot.parent, body);
              }

              dispose();
            }
          }
        },
      );
    }
  }
}

await test("the plum repeat wraps around the skirt while other surfaces stay solid", () => {
  const { body, dispose } = walker({
    ...initialLook,
    skirtPattern: "plum",
    hat: "gat",
  });
  const skirtColumns = new Set<number>();
  body.traverse((part) => {
    if (!isMesh(part) || part instanceof InstancedMesh) {
      return;
    }

    const uv = part.geometry.getAttribute("uv");
    for (let i = 0; i < uv.count; i++) {
      if (uv.getY(i) * height > 33 && uv.getY(i) * height < faceStart) {
        skirtColumns.add(uv.getX(i));
      }
    }
  });
  assert.ok(skirtColumns.size >= 20);
  dispose();
});

await test("accessories restore only colors in their own palette", () => {
  assert.deepEqual(
    decodeLook(
      '{"norigaeColor":"peach","jangdoColor":"peach","pouchColor":"constructor"}',
    ),
    { ...initialLook, norigae: "plum" },
  );
});
await test("saved norigae designs supersede legacy tassels and reject unknown IDs", () => {
  assert.equal(decodeLook('{"norigaeColor":"iris"}').norigae, "butterfly");
  assert.equal(
    decodeLook('{"norigaeColor":"gold","norigae":"plum"}').norigae,
    "plum",
  );
  assert.equal(decodeLook('{"norigaeColor":"__proto__"}').norigae, "jade");
});

await test("every registered wardrobe choice can be restored independently", () => {
  for (const [key, options] of Object.entries(appearanceOptions)) {
    for (const id of options) {
      assert.deepEqual(decodeLook(JSON.stringify({ [key]: id })), {
        ...initialLook,
        [key]: id,
      });
    }
  }
});

await test("cheek designs change only the portrait pixels, keeping the same silhouette", () => {
  const signatures = new Set<string>();
  const base = appearanceMap(initialLook);
  const offset = faceStart * base.image.width * 4;
  let count: number | undefined;
  for (const cheeks of appearanceOptions.cheeks) {
    const look = { ...initialLook, cheeks };
    const map = appearanceMap(look);
    const data = new Uint8Array(map.image.data.buffer);
    assert.deepEqual(
      data.subarray(0, offset),
      new Uint8Array(base.image.data.buffer, 0, offset),
    );
    signatures.add(Buffer.from(data.subarray(offset)).toString("base64"));
    const model = walker(look);
    let triangles = 0;
    model.body.traverse((part) => {
      if (isMesh(part)) {
        triangles +=
          ((part.geometry.index?.count ?? 0) *
            (part instanceof InstancedMesh ? part.count : 1)) /
          3;
      }
    });
    count ??= triangles;
    assert.equal(triangles, count);
    model.dispose();
    map.dispose();
  }

  base.dispose();
  assert.equal(signatures.size, appearanceOptions.cheeks.length);
});

await test("the back of a painted head stays clear even when a stroke crosses the profile", () => {
  const pixels = new Uint8Array(32 * 32 * 4);
  paint(pixels, 32, 0x112233)(0xffffff, 0.94, 0, 0.3, 0.2);
  for (let y = 0; y < 32; y++) {
    assert.equal(pixels[(y * 32 + 31) * 4], 17);
  }

  assert.equal(pixels[(16 * 32 + 28) * 4], 255);
});

await test("everyday garments keep their own hems and ignore stored custom dyes", () => {
  const jackets = new Set<string>();
  const skirts = new Set<string>();
  for (const jacketStyle of appearanceOptions.jacketStyle) {
    if (jacketStyle === "custom") {
      continue;
    }

    for (const skirtStyle of appearanceOptions.skirtStyle) {
      if (skirtStyle === "custom") {
        continue;
      }

      const look: Appearance = { ...initialLook, jacketStyle, skirtStyle };
      assert.deepEqual(decodeLook(JSON.stringify(look)), look);
      const plain = appearanceMap(look);
      const decorated = appearanceMap({
        ...look,
        jacket: "berry",
        skirt: "pine",
        jacketPattern: "bands",
        skirtPattern: "brocade",
      });
      assert.deepEqual(plain.image.data, decorated.image.data);
      const row = plain.image.width * 4;
      jackets.add(String(plain.image.data.slice(row, 33 * row)));
      skirts.add(String(plain.image.data.slice(33 * row, faceStart * row)));
      plain.dispose();
      decorated.dispose();
      for (const cut of ["skirt", "pants"] as const) {
        const model = walker({ ...look, cut, ornament: "norigae" });
        model.body.traverse((node) => {
          if (isMesh(node)) {
            assert.ok(
              node.geometry
                .getAttribute("position")
                .array.every(Number.isFinite),
            );
          }
        });
        model.dispose();
      }
    }
  }

  assert.equal(jackets.size, appearanceOptions.jacketStyle.length - 1);
  assert.equal(skirts.size, appearanceOptions.skirtStyle.length - 1);
});

await test("layered outfits and hairstyles share the character render budget", () => {
  for (const coat of appearanceOptions.coat) {
    for (const hair of appearanceOptions.hair) {
      for (const cut of appearanceOptions.cut) {
        for (const hat of hats) {
          const outfit: Appearance = {
            ...initialLook,
            hair,
            cut,
            coat,
            hat,
            hairColor: "silver",
            wrap: "ivory",
            shoes: "straw",
            ornament: "norigae",
            norigae: "plum",
            pin: "daenggi",
          };
          assert.deepEqual(decodeLook(JSON.stringify(outfit)), outfit);
          const model = walker(outfit);
          checkBudget(model.body);
          model.dispose();
        }
      }
    }
  }
});

await test("the most recent hairstyle or pin selection takes priority", () => {
  const bald = customize(initialLook, "hair", "balding");
  assert.equal(bald.pin, "none");
  const braid = customize(bald, "pin", "daenggi");
  assert.equal(braid.hair, "braid");
  const headcloth = customize(braid, "hat", "cloth");
  assert.equal(headcloth.pin, "daenggi");
  const bun = customize(headcloth, "pin", "binyeo");
  assert.equal(bun.hair, "jjok");
  assert.equal(bun.hat, "none");
  assert.equal(customize(bun, "hair", "braid").pin, "none");
});

await test("a wooden binyeo needs the same support as an ornate one", () => {
  const look = customize(
    { ...initialLook, hair: "braid", hat: "jobawi" },
    "pin",
    "wood",
  );
  assert.equal(look.hair, "jjok");
  assert.equal(look.hat, "none");
  assert.equal(customize(look, "hair", "braid").pin, "none");
});

await test("saekdong stripes stay on sleeves, leaving the torso plain", () => {
  const { body, dispose } = walker(
    { ...initialLook, jacketStyle: "custom", jacketPattern: "bands" },
    "jacket",
  );
  const sides = new Set<number>();
  body.traverse((part) => {
    if (!part.visible || !isMesh(part) || part instanceof InstancedMesh) {
      return;
    }

    const uv = part.geometry.getAttribute("uv");
    const pos = part.geometry.getAttribute("position");
    for (let i = 0; i < uv.count; i++) {
      if (uv.getY(i) > 0) {
        const x = pos.getX(i);
        assert.ok(Math.abs(x) > 0.15);
        sides.add(Math.sign(x));
      }
    }
  });
  dispose();
  assert.deepEqual(sides, new Set([-1, 1]));
});
