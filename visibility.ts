import { detailReach } from "./terrain.ts";
import {
  Group,
  Mesh,
  type Box3,
  type Frustum,
  type Material,
  type MeshLambertMaterial,
  type Object3D,
} from "three";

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
    add(mesh: Mesh, parent = group) {
      mesh.updateMatrix();
      mesh.geometry.computeBoundingBox();
      const local = mesh.geometry.boundingBox;
      if (!local) {
        throw new Error("Missing scenery bounds");
      }

      const box = local.clone().applyMatrix4(mesh.matrix);
      mesh.frustumCulled = false;
      parent.add(mesh);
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

// The player is at the world origin during rendering. Measure across the
// surface for large meshes (even a road painted on a single quad), and
// at the root for repeated instances so each keeps its whole silhouette.
const distanceShader: Material["onBeforeCompile"] = (shader) => {
  shader.uniforms["detailReach"] = { value: detailReach };
  shader.vertexShader =
    `varying vec2 detailXZ;
    ` +
    shader.vertexShader.replace(
      "#include <project_vertex>",
      `
      #include <project_vertex>
      #ifdef USE_INSTANCING
        detailXZ = (modelMatrix * instanceMatrix[3]).xz;
      #else
        detailXZ = (modelMatrix * vec4(transformed, 1.)).xz;
      #endif
    `,
    );
  shader.fragmentShader =
    "uniform float detailReach; varying vec2 detailXZ;\n" +
    shader.fragmentShader.replace(
      "#include <alphatest_fragment>",
      `
      float d2 = dot(detailXZ, detailXZ);
      if (d2 > 0.5625 * detailReach * detailReach) {
        float coverage = 1.0 - smoothstep(0.75 * detailReach, detailReach, sqrt(d2));
        #ifdef OPAQUE
          const mat4 bayer = mat4(0.,8.,2.,10., 12.,4.,14.,6., 3.,11.,1.,9., 15.,7.,13.,5.);
          ivec2 p = ivec2(mod(gl_FragCoord.xy, 4.0));
          if (coverage * 16.0 < bayer[p.x][p.y] + 0.5) discard;
        #else
          diffuseColor.a *= coverage;
        #endif
      }
      #include <alphatest_fragment>
    `,
    );
};

// Register on insertion, including later additions to an existing group
// (e.g. a resident changing clothes). No per-frame scene traversal.
// Ground and sky have their own continuous surfaces outside this group.
function isMesh(node: Object3D): node is Mesh {
  return node instanceof Mesh;
}

function register(node: Object3D) {
  if (isMesh(node)) {
    const { material } = node;
    for (const m of Array.isArray(material) ? material : [material]) {
      if (m.onBeforeCompile !== distanceShader) {
        m.onBeforeCompile = distanceShader;
        m.needsUpdate = true;
      }
    }
  }

  node.addEventListener("childadded", registerChild);
}

function registerChild({ child }: { child: Object3D }) {
  child.traverse(register);
}

export function sceneryGroup() {
  const group = new Group();
  register(group);

  return group;
}
