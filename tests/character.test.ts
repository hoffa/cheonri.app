import { renderBudgets } from "./render-budgets.ts";
import { Mesh, InstancedMesh, type Object3D } from "three";
import test from "node:test";
import assert from "node:assert/strict";
import { walker } from "../character.ts";

import {
  appearanceOptions,
  initialLook,
  decodeLook,
  patterns,
  hats,
} from "../appearance.ts";

function isMesh(part: Object3D): part is Mesh {
  return part instanceof Mesh;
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
                triangles +=
                  (count / 3) *
                  (part instanceof InstancedMesh ? part.count : 1);
              });
              assert.ok(
                draws <= renderBudgets.characterDraws,
                `${String(draws)} character draw calls`,
              );
              assert.ok(
                triangles <= renderBudgets.characterTriangles,
                `${String(triangles)} character triangles`,
              );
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
      if (uv.getY(i) > 0.5) {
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
