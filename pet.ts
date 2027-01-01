import { elevation } from "./crossings.ts";
import * as T from "three";
import type { companionTrail } from "./companion";
import type { Appearance } from "./appearance.ts";
import { coat } from "./pet-coat.ts";

export function petModel(id: Appearance["pet"]) {
  const cat = id === "tabby";
  const mesh = new T.Group();
  mesh.scale.setScalar(cat ? 0.74 : 0.8);
  const rig = new T.Group();
  mesh.add(rig);
  const parts = coat(id);
  const material = new T.MeshLambertMaterial({
    map: parts.map,
    vertexColors: true,
    side: T.DoubleSide,
  });
  const torso = new T.Mesh(parts.torso, material);
  const tail = new T.Mesh(parts.tail, material);
  const legs = new T.InstancedMesh(parts.paw, material, 4);
  legs.boundingSphere = new T.Sphere(new T.Vector3(0, 0.2, 0), 0.66);
  const shade = new T.Mesh(
    new T.CircleGeometry(0.38, 16),
    new T.MeshBasicMaterial({
      color: 0x413047,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    }),
  );
  shade.rotation.x = -Math.PI / 2;
  shade.scale.y = 1.35;
  shade.position.y = 0.022;
  rig.add(torso, tail, legs, shade);
  const foot = new T.Object3D();
  const normal = new T.Vector3();
  const up = new T.Vector3(0, 1, 0);
  let previous = 0;

  function place(
    follower: ReturnType<typeof companionTrail>["follower"],
    time: number,
    eating = false,
  ) {
    const { x, z, facing, distance } = follower;
    mesh.position.set(x, elevation(follower), z);
    mesh.rotation.y = facing;
    normal
      .set(
        elevation({ x: x - 0.5, z }) - elevation({ x: x + 0.5, z }),
        1,
        elevation({ x, z: z - 0.5 }) - elevation({ x, z: z + 0.5 }),
      )
      .normalize()
      .applyAxisAngle(up, -facing);
    rig.quaternion.setFromUnitVectors(up, normal);
    const gait =
      previous === distance ? 0 : Math.sin(distance * (cat ? 10 : 8));
    previous = distance;
    const bob = Math.abs(gait) * (cat ? 0.018 : 0.035);
    torso.position.y = bob;
    torso.rotation.x = eating ? 0.44 + 0.054 * Math.sin(time * 8) : 0;
    tail.position.set(0, 0.419 + bob + (eating ? 0.13 : 0), -0.358);
    tail.rotation.z = Math.sin(time * (cat ? 2.4 : 8)) * (cat ? 0.23 : 0.41);
    let i = 0;
    for (const s of [-1, 1]) {
      for (const end of [-1, 1]) {
        const step = gait * s * end;
        foot.position.set(
          s * (cat ? 0.107 : 0.141),
          Math.max(0, step) * 0.078,
          end * 0.235 + step * (cat ? 0.116 : 0.084),
        );
        foot.rotation.x = -step * (cat ? 0.31 : 0.23);
        foot.updateMatrix();
        legs.setMatrixAt(i++, foot.matrix);
      }
    }

    legs.instanceMatrix.needsUpdate = true;
  }

  function previewPose(angle: number) {
    previous = 0;
    place({ x: 0, z: 0, distance: 0, facing: angle }, 0.23);
  }

  function dispose() {
    mesh.removeFromParent();
    legs.dispose();
    parts.map.dispose();
    parts.torso.dispose();
    parts.tail.dispose();
    parts.paw.dispose();
    material.dispose();
    shade.material.dispose();
    shade.geometry.dispose();
  }

  return { id, mesh, legs, place, pose: previewPose, dispose };
}
