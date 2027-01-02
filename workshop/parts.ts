import * as T from "three";

// Static props and reusable batches for the moving parts of a workshop.
export function parts() {
  const scene = new T.Scene();
  const sun = new T.DirectionalLight(0xffe4be, 2);
  sun.position.set(-4, 6, 5);
  scene.add(sun, new T.HemisphereLight(0xfff4e4, 0xf9cac2, 1.45));
  const owned = new Set<{ dispose(): void }>();

  function keep<A extends { dispose(): void }>(resource: A) {
    owned.add(resource);

    return resource;
  }

  function mesh(
    parent: T.Object3D,
    shape: T.BufferGeometry,
    color: number,
    x: number,
    y: number,
    z: number,
  ) {
    const part = new T.Mesh(
      keep(shape),
      keep(
        new T.MeshPhongMaterial({ color, shininess: 24, specular: 0x302220 }),
      ),
    );
    part.position.set(x, y, z);
    parent.add(part);

    return part;
  }

  function segments(parent: T.Object3D, capacity: number) {
    const batch = keep(
      new T.InstancedMesh(
        keep(new T.CylinderGeometry(1, 1, 1, 8)),
        keep(new T.MeshPhongMaterial({ shininess: 18, specular: 0x42302a })),
        capacity,
      ),
    );
    batch.frustumCulled = false;
    batch.count = 0;
    parent.add(batch);
    const pose = new T.Object3D();
    const axis = new T.Vector3(0, 1, 0);
    const direction = new T.Vector3();
    const tint = new T.Color();

    return {
      clear() {
        batch.count = 0;
      },

      add(from: T.Vector3, to: T.Vector3, r: number, color: number) {
        if (batch.count >= capacity) {
          throw new Error("Workshop segment batch full");
        }

        direction.subVectors(to, from);
        pose.scale.set(r, direction.length() + 0.15, r);
        pose.position.lerpVectors(from, to, 0.5);
        pose.quaternion.setFromUnitVectors(axis, direction.normalize());
        pose.updateMatrix();
        batch.setMatrixAt(batch.count, pose.matrix);
        batch.setColorAt(batch.count, tint.setHex(color));
        batch.count++;
        batch.instanceMatrix.needsUpdate = true;
        if (batch.instanceColor) {
          batch.instanceColor.needsUpdate = true;
        }
      },
    };
  }

  return {
    scene,
    mesh,
    segments,
    keep,
    dispose() {
      for (const resource of owned) {
        resource.dispose();
      }

      owned.clear();
    },
  };
}
