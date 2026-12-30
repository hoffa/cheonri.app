import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// Batch the static parts after posing them. Feet remain separate for animation.
export function modelParts() {
  const body = new T.Group();
  const details: { pose: T.Object3D; color: number }[] = [];
  const large: typeof details = [];
  const smallSphere = new T.SphereGeometry(1, 8, 5);
  function oval(
    parent: T.Group,
    color: number,
    x: number,
    y: number,
    z: number,
    rx: number,
    ry: number,
    rz: number,
    detailed = Math.max(rx, ry, rz) >= 0.22,
  ) {
    const mesh = new T.Object3D();
    const batch = detailed ? large : details;
    batch.push({ pose: mesh, color });
    mesh.position.set(x, y, z);
    mesh.scale.set(rx, ry, rz);
    parent.add(mesh);
    return mesh;
  }
  const surfaces: T.BufferGeometry[] = [];
  // Revolve a colored outline for garments, brims and other rigid details.
  function surface(rows: [number, number, number][]) {
    const segments = 20;
    const geometry = new T.LatheGeometry(
      rows.map(([r, y]) => new T.Vector2(r, y)),
      segments,
    );
    const colors: number[] = [];
    for (let i = 0; i <= segments; i++) {
      for (const [, , dye] of rows) {
        const c = new T.Color(dye);
        colors.push(c.r, c.g, c.b);
      }
    }
    geometry.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    surfaces.push(geometry);
    return geometry;
  }

  function bake() {
    if (surfaces.length) {
      const combined = mergeGeometries(surfaces);
      for (const part of surfaces) {
        part.dispose();
      }
      body.add(
        new T.Mesh(
          combined,
          new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }),
        ),
      );
    }
    // Bake the head tilt and local poses once. Only the feet move independently.
    body.updateMatrixWorld(true);
    const material = new T.MeshLambertMaterial();
    function batch(parts: typeof details, geometry: T.SphereGeometry) {
      const instances = new T.InstancedMesh(geometry, material, parts.length);
      parts.forEach(({ pose, color }, i) => {
        instances.setMatrixAt(i, pose.matrixWorld);
        instances.setColorAt(i, new T.Color(color));
        pose.removeFromParent();
      });
      body.add(instances);
    }
    batch(large, new T.SphereGeometry(1, 14, 10));
    batch(details, smallSphere);
  }
  function dispose() {
    body.traverse((part) => {
      if (part instanceof T.InstancedMesh) {
        part.dispose();
      }
      if (part instanceof T.Mesh) {
        if (part.geometry instanceof T.BufferGeometry) {
          part.geometry.dispose();
        }
        if (part.material instanceof T.Material) {
          part.material.dispose();
        }
      }
    });
  }

  return { body, oval, surface, smallSphere, bake, dispose };
}
