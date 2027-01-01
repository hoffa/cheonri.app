import assert from "node:assert/strict";
import { test } from "node:test";
import {
  Group,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  PlaneGeometry,
} from "three";
import { sceneryGroup } from "../visibility.ts";

await test("ordinary, nested and later-added scenery share the same distance transition", () => {
  const world = sceneryGroup();
  const geometry = new PlaneGeometry();
  const painted = new MeshBasicMaterial({ transparent: true });
  const solid = new MeshLambertMaterial();
  const original = solid.customProgramCacheKey();
  const prefab = new Group();
  prefab.add(new Mesh(geometry, solid));
  world.add(prefab);
  assert.notEqual(solid.customProgramCacheKey(), original);
  const version = solid.version;
  prefab.add(new Mesh(geometry, [painted, solid]));
  assert.equal(painted.customProgramCacheKey(), solid.customProgramCacheKey());
  assert.equal(solid.version, version);
  const instances = new InstancedMesh(geometry, new MeshLambertMaterial(), 3);
  world.add(instances);
  assert.equal(
    instances.material.customProgramCacheKey(),
    solid.customProgramCacheKey(),
  );
  assert.equal(new MeshLambertMaterial().customProgramCacheKey(), original);
});
