import { renderBudgets } from "./render-budgets.ts";
import { Mesh, InstancedMesh, type Object3D } from "three";
import test from "node:test";
import assert from "node:assert/strict";
import { walker } from "../character.ts";

import { outfits, initialLook, decodeLook } from "../appearance.ts";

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

for (const { name, jacket, bottom } of outfits) {
  for (const hair of ["bun", "twin", "short", "sangtu"] as const) {
    await test(
      name + " with " + hair + " keeps independent feet within budget",
      () => {
        for (const hat of ["none", "gat", "satgat"] as const) {
          for (const ornament of [
            "none",
            "norigae",
            "pouch",
            "jangdo",
          ] as const) {
            const look = {
              ...initialLook,
              jacket,
              bottom,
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
                (count / 3) * (part instanceof InstancedMesh ? part.count : 1);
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
