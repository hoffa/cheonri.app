import type { Feature } from "./landscape.ts";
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

function distantTree(species: Species, season: Season) {
  const pine = species === "pine";
  const model = new Model();
  const colors = scenery[season].plum;
  model.add(0, 1.25, 0, 0.32, 2.5, 0.32, 0x754335);
  model.add(
    0,
    2.36,
    0,
    3.25,
    pine ? 1.42 : 2.12,
    3.12,
    pine ? 0x284e3a : colors[0],
    crown,
  );
  model.add(
    0,
    3.18,
    0,
    2.6,
    1.63,
    2.51,
    season === "winter" || !pine ? colors[2] : 0x46724d,
    crown,
  );

  return model.finish();
}

// Batch stationary trees by species. Only split off a translucent instance
// when a tree comes between the player and the camera.
export function grove(group: T.Group, solid: T.MeshLambertMaterial) {
  // Reuse instance slots and fade materials across chunk transitions.
  const entries = Array.from(
    new Set(trees.map((t) => t.species)),
    (species) => {
      const geometry = treeGeometry(species);

      function slot() {
        const individual = new T.Mesh(geometry, solid);
        individual.matrixAutoUpdate = false;
        individual.visible = false;
        group.add(individual);

        return {
          individual,
          fade: occlusionFade(solid),
          bounds: new T.Box3(),
          trunkAndCrown: new T.Box3(),
        };
      }

      return {
        species,
        geometry,
        slot,
        slots: new Map<string, ReturnType<typeof slot>>(),
        pool: Array<ReturnType<typeof slot>>(),
        batch: new T.InstancedMesh(geometry, solid, 1),
        far: new T.InstancedMesh(distantTree(species, "spring"), solid, 1),
      };
    },
  );

  function populate(features: Feature[]) {
    for (const entry of entries) {
      const { species, slots, pool, geometry } = entry;
      const points = trees
        .filter((t) => t.species === species)
        .map((t) => ({ ...t, y: 0 }));
      for (const p of features) {
        if (p.kind === species) {
          points.push({
            ...p,
            species,
            yaw: p.x,
            halfX: p.radius,
            halfZ: p.radius,
          });
        }
      }

      const positions = new Map(
        points.map((p) => [String(p.x) + "/" + String(p.z), p]),
      );
      for (const [key, item] of slots) {
        if (!positions.has(key)) {
          item.individual.visible = false;
          item.fade(false, 1);
          pool.push(item);
          slots.delete(key);
        }
      }

      geometry.computeBoundingBox();
      const box = geometry.boundingBox;
      if (!box) {
        throw new Error("Missing tree bounds");
      }

      for (const [key, t] of positions) {
        if (slots.has(key)) {
          continue;
        }

        const item = pool.pop() ?? entry.slot();
        const mesh = item.individual;
        mesh.geometry = geometry;
        mesh.position.set(t.x, t.y, t.z);
        mesh.scale.setScalar(t.scale);
        mesh.rotation.y = t.yaw;
        mesh.updateMatrix();
        item.trunkAndCrown.copy(box).applyMatrix4(mesh.matrix);
        item.bounds.copy(item.trunkAndCrown);
        item.bounds.min.y = t.y + 1.56 * t.scale;
        slots.set(key, item);
      }

      if (
        !entry.batch.parent ||
        entry.batch.instanceMatrix.count < slots.size
      ) {
        entry.batch.removeFromParent();
        entry.batch.dispose();
        entry.batch = new T.InstancedMesh(
          geometry,
          solid,
          2 ** Math.ceil(Math.log2(slots.size)),
        );
        entry.batch.frustumCulled = false;
        entry.far.removeFromParent();
        entry.far.dispose();
        entry.far = new T.InstancedMesh(
          entry.far.geometry,
          solid,
          entry.batch.instanceMatrix.count,
        );
        entry.far.frustumCulled = false;
        group.add(entry.batch, entry.far);
      }
    }
  }

  function setSeason(season: Season) {
    for (const entry of entries) {
      const geometry = treeGeometry(entry.species, season);
      entry.batch.geometry = geometry;
      entry.far.geometry.dispose();
      entry.far.geometry = distantTree(entry.species, season);
      for (const item of [...entry.slots.values(), ...entry.pool]) {
        item.individual.geometry = geometry;
      }

      entry.geometry.dispose();
      entry.geometry = geometry;
    }
  }

  function reveal(ray: T.Ray, frustum: T.Frustum, dt: number) {
    for (const { slots, batch, far } of entries) {
      let distant = 0;
      let count = 0;
      for (const item of slots.values()) {
        const distance = item.individual.position.distanceToSquared(ray.origin);
        const visible =
          distance < 100 ** 2 && frustum.intersectsBox(item.trunkAndCrown);
        const material = item.fade(
          visible && ray.intersectsBox(item.bounds),
          dt,
        );
        item.individual.material = material;
        item.individual.visible = visible && material !== solid;
        if (visible && material === solid) {
          if (distance > 32 ** 2) {
            far.setMatrixAt(distant++, item.individual.matrix);
          } else {
            batch.setMatrixAt(count++, item.individual.matrix);
          }
        }
      }

      far.count = distant;
      far.visible = distant > 0;
      if (distant) {
        far.instanceMatrix.needsUpdate = true;
      }

      batch.count = count;
      batch.visible = count > 0;
      if (count) {
        batch.instanceMatrix.needsUpdate = true;
      }
    }
  }

  return { reveal, setSeason, populate };
}
