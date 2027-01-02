import { clayMesh } from "./clay-mesh.ts";
import * as T from "three";
import { stand } from "./layout.ts";
import type { Bowl } from "./simulation/inventory.ts";
export function displayBowl(group: T.Group, offset = 0, size = 1) {
  const material = new T.MeshLambertMaterial();
  let last: Bowl | undefined;
  let mesh: T.Mesh | undefined;

  return (item: Bowl | undefined) => {
    if (item === last) {
      return;
    }

    last = item;
    if (mesh) {
      mesh.removeFromParent();
      mesh.geometry.dispose();
      mesh = undefined;
    }
    if (!item) {
      return;
    }

    const clay = clayMesh(16, 16);
    clay.update(item.profile);
    material.color.set(item.glazed ? 0x42b9a0 : 0xe8995b);
    mesh = new T.Mesh(clay.geometry, material);
    mesh.scale.setScalar(size / 300);
    mesh.position.set(stand.x + offset, 0.64, stand.z);
    group.add(mesh);
  };
}
