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

// Instanced scenery lives in the player-centred world group. Give each
// instance one coverage value at its root so branches never detach. A fixed
// pixel pattern writes normal depth and needs no sorting or extra draw.
export function streamedMaterial(solid: MeshLambertMaterial, reach: number) {
  const material = solid.clone();
  material.onBeforeCompile = (shader) => {
    shader.uniforms["detailReach"] = { value: reach };
    shader.vertexShader =
      `uniform float detailReach;
       varying float coverage;
      ` +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `
        #include <begin_vertex>
        #ifdef USE_INSTANCING
          vec2 root = (modelMatrix * instanceMatrix[3]).xz;
        #else
          vec2 root = (modelMatrix * vec4(position,1.)).xz;
        #endif
        coverage = 1.0 - smoothstep(0.75 * detailReach, detailReach, length(root));
      `,
      );
    shader.fragmentShader =
      "varying float coverage;\n" +
      shader.fragmentShader.replace(
        "#include <clipping_planes_fragment>",
        `
        #include <clipping_planes_fragment>
        if (coverage < 1.0) {
          const mat4 bayer = mat4(0.,8.,2.,10., 12.,4.,14.,6., 3.,11.,1.,9., 15.,7.,13.,5.);
          ivec2 p = ivec2(mod(gl_FragCoord.xy, 4.0));
          if (coverage * 16.0 < bayer[p.x][p.y] + 0.5) discard;
        }
      `,
      );
  };

  return material;
}
