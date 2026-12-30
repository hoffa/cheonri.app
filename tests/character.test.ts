import { renderBudgets } from "./render-budgets.ts";
import { Mesh, InstancedMesh, type Object3D } from "three";
import test from "node:test";
import assert from "node:assert/strict";
import { walker } from "../character.ts";

function isMesh(part: Object3D): part is Mesh {
  return part instanceof Mesh;
}

await test("the walking model keeps independent feet within its rendering budget", () => {
  const { body, feet } = walker();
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
  assert.equal(new Set(feet).size, 2);
  for (const foot of feet) {
    assert.equal(foot.parent, body);
  }
});
