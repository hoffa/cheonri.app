import { radius, sections } from "./simulation/pottery.ts";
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

    const [a, b, c] = item.profile;
    const foot = radius(sections[0], a);
    const side = radius(sections[1], b);
    const lip = radius(sections[2], c);
    const profile = [
      [0, 0],
      [foot, 0],
      [foot, 0.07],
      [side, 0.19],
      [lip, 0.39],
      [lip - 0.04, 0.39],
      [side - 0.04, 0.22],
      [0, 0.1],
    ];
    material.color.set(item.glazed ? 0x42b9a0 : 0xe8995b);
    mesh = new T.Mesh(
      new T.LatheGeometry(
        profile.map(([x, y]) => new T.Vector2(x, y)),
        16,
      ),
      material,
    );
    mesh.scale.setScalar(size);
    mesh.position.set(stand.x + offset, 0.64, stand.z);
    group.add(mesh);
  };
}
