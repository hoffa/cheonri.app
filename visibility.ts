import type { Box3, Group, Mesh, Frustum, MeshLambertMaterial } from "three";

// Each obstruction owns its fade. The opaque material stays shared.
export function occlusionFade(solid: MeshLambertMaterial) {
  let progress = 0;
  let translucent: MeshLambertMaterial | undefined;

  return (blocked: boolean, dt: number) => {
    const duration = blocked ? 0.2 : 0.32;
    progress = Math.max(
      0,
      Math.min(1, progress + (blocked ? dt : -dt) / duration),
    );
    if (progress === 0) {
      return solid;
    }
    if (!translucent) {
      translucent = solid.clone();
      translucent.transparent = true;
      translucent.depthWrite = false;
    }

    const eased = progress * progress * (3 - 2 * progress);
    translucent.opacity = 1 - 0.895 * eased;

    return translucent;
  };
}

// World-space boxes remain stable as the camera moves the parent group.
// A flat terrain tile has a very loose bounding sphere, especially from above.
export function sceneryLayer(group: Group) {
  const bounds = new Map<Mesh, Box3>();

  return {
    add(mesh: Mesh) {
      mesh.updateMatrix();
      mesh.geometry.computeBoundingBox();
      const local = mesh.geometry.boundingBox;
      if (!local) {
        throw new Error("Missing scenery bounds");
      }

      const box = local.clone().applyMatrix4(mesh.matrix);
      mesh.frustumCulled = false;
      group.add(mesh);
      bounds.set(mesh, box);

      return box;
    },

    remove(mesh: Mesh) {
      bounds.delete(mesh);
      mesh.removeFromParent();
    },

    cull(frustum: Frustum) {
      for (const [mesh, box] of bounds) {
        mesh.visible = frustum.intersectsBox(box);
      }
    },
  };
}
