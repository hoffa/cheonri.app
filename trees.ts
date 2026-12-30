import { occlusionFade } from "./visibility.ts";
import { scenery, type Season } from "./seasons.ts";
import * as T from "three";
import { Model } from "./model.ts";
import { trees, type Species } from "./layout.ts";

type Point = [number, number, number];
const crown = new T.IcosahedronGeometry(0.5);

export function treeGeometry(species: Species, season: Season = "spring") {
  const model = new Model();
  const pine = species === "pine";
  const [shade, mid, highlight] = scenery[season].plum;
  const bark = pine ? 0x8a5035 : 0x684135;
  function branch(start: Point, end: Point, r: number) {
    const a = new T.Vector3(...start);
    const b = new T.Vector3(...end);
    const axis = b.clone().sub(a);
    const wood = new T.CylinderGeometry(
      r * 0.73,
      r,
      axis.length() + r * 0.55,
      6,
      1,
      true,
    ).toNonIndexed();
    const center = a.lerp(b, 0.5);
    wood.applyQuaternion(
      new T.Quaternion().setFromUnitVectors(
        new T.Vector3(0, 1, 0),
        axis.normalize(),
      ),
    );
    model.add(center.x, center.y, center.z, 1, 1, 1, bark, wood);
  }
  function foliage([x, y, z]: Point, size: number) {
    const h = (pine ? 0.55 : 1.07) * size;
    model.add(x, y, z, size * 2, h, size * 1.7, pine ? 0x204c3c : shade, crown);
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 0.4;
      const ox = x + size * 0.54 * Math.cos(a);
      const oz = z + size * 0.5 * Math.sin(a);
      const tint = pine ? 0x37735a : mid;
      const light = pine ? 0x628e53 : highlight;
      const leaf = i % 3 ? tint : light;
      model.add(
        ox,
        y + h * (0.27 + 0.16 * (i % 2)),
        oz,
        size * 1.23,
        h * 0.94,
        size,
        season === "winter" ? highlight : leaf,
        crown,
      );
    }
  }
  const fork: Point = [-0.21, 1.18, 0];
  const bend: Point = [0.35, 2.08, -0.12];
  const top: Point = [0.09, 3.19, 0];
  branch([0, 0, 0], fork, 0.22);
  branch(fork, bend, 0.166);
  branch(bend, top, 0.122);
  const limbs: [Point, Point, number][] = [
    [fork, [-1.16, 1.92, 0.29], 0.9],
    [bend, [1.34, 2.33, 0.29], 0.94],
    [bend, [0.6, 2.59, -1.02], 0.8],
    [bend, [-0.47, 2.6, 0.95], 0.78],
  ];
  for (const [start, end, r] of limbs) {
    const joint: Point = [end[0] * 0.76, end[1] - 0.45, end[2] * 0.72];
    branch(start, joint, 0.103);
    branch(joint, end, 0.076);
    foliage(end, r);
  }
  foliage(top, 1.14);
  return model.finish();
}

// Batch stationary trees by species. Only split off a translucent instance
// when a tree comes between the player and the camera.
export function grove(group: T.Group, solid: T.MeshLambertMaterial) {
  const entries = Array.from(
    new Set(trees.map((t) => t.species)),
    (species) => {
      const geometry = treeGeometry(species);
      geometry.computeBoundingBox();
      const box = geometry.boundingBox;
      if (!box) {
        throw new Error("Missing tree bounds");
      }
      const placements = trees
        .filter((t) => t.species === species)
        .map((t) => {
          const pose = new T.Object3D();
          pose.position.set(t.x, 0, t.z);
          pose.scale.setScalar(t.scale);
          pose.rotation.y = t.yaw;
          pose.updateMatrix();
          const bounds = box.clone().applyMatrix4(pose.matrix);
          bounds.min.y = 1.56 * t.scale;
          const individual = new T.Mesh(geometry, solid);
          individual.matrixAutoUpdate = false;
          individual.matrix.copy(pose.matrix);
          individual.visible = false;
          group.add(individual);
          return {
            individual,
            fade: occlusionFade(solid),
            matrix: pose.matrix,
            bounds,
            trunkAndCrown: box.clone().applyMatrix4(pose.matrix),
            batched: false,
          };
        });
      const batch = new T.InstancedMesh(geometry, solid, placements.length);
      // Frustum tests below already cover individual trees.
      batch.frustumCulled = false;
      batch.visible = false;
      group.add(batch);
      return { species, geometry, placements, batch };
    },
  );
  function setSeason(season: Season) {
    for (const entry of entries) {
      const geometry = treeGeometry(entry.species, season);
      entry.batch.geometry = geometry;
      for (const { individual } of entry.placements) {
        individual.geometry = geometry;
      }
      entry.geometry.dispose();
      entry.geometry = geometry;
    }
  }
  function reveal(ray: T.Ray, frustum: T.Frustum, dt: number) {
    for (const { placements, batch } of entries) {
      let changed = false;
      for (const tree of placements) {
        const visible = frustum.intersectsBox(tree.trunkAndCrown);
        const material = tree.fade(
          visible && ray.intersectsBox(tree.bounds),
          dt,
        );
        tree.individual.material = material;
        tree.individual.visible = visible && material !== solid;
        const batched = visible && material === solid;
        if (tree.batched !== batched) {
          tree.batched = batched;
          changed = true;
        }
      }
      if (changed) {
        let count = 0;
        for (const tree of placements) {
          if (tree.batched) {
            batch.setMatrixAt(count++, tree.matrix);
          }
        }
        batch.count = count;
        batch.visible = count > 0;
        batch.instanceMatrix.needsUpdate = true;
      }
    }
  }
  return { reveal, setSeason };
}
