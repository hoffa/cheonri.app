import { test } from "node:test";
import assert from "node:assert/strict";
import { Frustum, Group, InstancedMesh, Matrix4, Ray, Vector3 } from "three";
import { grove, treeGeometry } from "../trees.ts";
import { detailReach } from "../terrain.ts";
import { seasons } from "../seasons.ts";

await test("each species keeps one mesh across the old switch, even on steep ground", () => {
  const group = new Group();
  const forest = grove(group);
  const view = new Frustum().setFromProjectionMatrix(
    new Matrix4().makeOrthographic(-1010, -990, 370, 350, 1000, 1200),
  );
  const root = new Vector3(-1000, 360, -1100);

  for (const kind of ["pine", "plum"] as const) {
    forest.populate([
      { kind, x: root.x, y: root.y, z: root.z, scale: 1, radius: 0.2 },
    ]);
    for (const season of seasons) {
      forest.setSeason(season);

      function visible(distance: number) {
        const eye = root.clone().add(new Vector3(0, distance / 2, distance));
        forest.reveal(new Ray(eye, new Vector3(0, 0, 1)), view, 1);

        return group.children.find(
          (mesh) => mesh instanceof InstancedMesh && mesh.visible,
        );
      }

      const close = visible(4);
      assert.ok(close);
      for (const d of [31.9, 32.1, detailReach - 1, 32.1, 31.9, 4]) {
        assert.equal(visible(d), close);
      }

      assert.equal(visible(detailReach), undefined);
    }
  }
});

await test("bark samples the neutral patch while leaf grain stays fixed across seasons", () => {
  for (const species of ["pine", "plum"] as const) {
    const geometry = treeGeometry(species);
    const uv = geometry.getAttribute("uv");
    assert.equal(uv.count, geometry.getAttribute("position").count);
    assert.equal(uv.getX(0), 0);
    assert.equal(uv.getY(0), 0);
    assert.ok(uv.array.some((value) => value !== 0));
    const winter = treeGeometry(species, "winter");
    assert.deepEqual(winter.getAttribute("uv").array, uv.array);
    winter.dispose();
    geometry.dispose();
  }
});
