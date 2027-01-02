import { headSurface } from "./scalp.ts";
import { loft } from "./loft.ts";
import { appearanceMap, mapCloth } from "./appearance-map.ts";
import { dyes, type Appearance } from "./appearance.ts";
import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// Batch the static parts after posing them. Feet remain separate for animation.
export type ModelPart =
  "head" | "jacket" | "bottom" | "wrap" | "shoes" | "ornament" | "hands";
export function modelParts(look: Appearance, only?: ModelPart) {
  let include = only === undefined || only === "head";

  function section(part: ModelPart) {
    include = only === undefined || only === part;
  }

  const body = new T.Group();
  const details: { pose: T.Object3D; color: number }[] = [];
  const large: typeof details = [];
  const smallSphere = new T.SphereGeometry(1, 8, 4);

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
    if (include) {
      batch.push({ pose: mesh, color });
    }

    mesh.position.set(x, y, z);
    mesh.scale.set(rx, ry, rz);
    if (include) {
      parent.add(mesh);
    }

    return mesh;
  }

  const map = appearanceMap(look);

  function textured(part: "jacket" | "skirt" | "pants") {
    return (
      look[`${part}Pattern`] !== "plain" ||
      (part !== "pants" && look[`${part}Style`] !== "custom")
    );
  }

  function face(head: T.Group) {
    head.updateMatrix();
    if (include) {
      surfaces.push(headSurface(look).applyMatrix4(head.matrix));
    }
  }

  const surfaces: T.BufferGeometry[] = [];

  // Revolve a colored outline for garments, brims and other rigid details.
  function surface(
    rows: [number, number, number][],
    garment?: "skirt" | "jacket",
  ) {
    const segments = garment === "jacket" ? 10 : 20;
    const geometry = new T.LatheGeometry(
      rows.map(([r, y]) => new T.Vector2(r, y)),
      segments,
    );
    if (garment === "skirt") {
      const pos = geometry.getAttribute("position");
      // The gathers narrow as they approach the waistband.
      for (let i = 0; i < pos.count; i++) {
        const t = (pos.getY(i) - 0.19) / 0.804;
        const fold =
          Math.floor(i / rows.length) % 2 === 0 ? 1 : 0.952 + 0.038 * t;
        pos.setX(i, pos.getX(i) * fold);
        pos.setZ(i, pos.getZ(i) * fold);
      }

      geometry.computeVertexNormals();
    }

    const colors: number[] = [];
    for (let i = 0; i <= segments; i++) {
      for (const [, , dye] of rows) {
        const c = new T.Color(dye);
        colors.push(c.r, c.g, c.b);
      }
    }

    geometry.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    if (garment && textured(garment)) {
      mapCloth(geometry, garment);
    } else {
      geometry.getAttribute("uv").array.fill(0);
    }

    if (include) {
      surfaces.push(geometry);
    } else {
      geometry.dispose();
    }

    return geometry;
  }

  function cloth(
    part: "jacket" | "pants",
    profile: [number, number, number][],
  ) {
    const dye = dyes[look[part]].color;
    const geometry = loft(profile.map(([y, w, d]) => [y, w, d, dye]));
    // Saekdong joins colourful sleeve panels. Leave the torso in its base dye.
    const stripedSleeves =
      part === "jacket" &&
      look.jacketStyle === "custom" &&
      look.jacketPattern === "bands";
    if (textured(part) && !stripedSleeves) {
      mapCloth(geometry, part);
    } else {
      geometry.getAttribute("uv").array.fill(0);
    }

    if (include) {
      surfaces.push(geometry);
    } else {
      geometry.dispose();
    }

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
          new T.MeshLambertMaterial({
            map,
            vertexColors: true,
            side: T.DoubleSide,
          }),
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
    map.dispose();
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

  return { section, body, face, oval, cloth, surface, bake, dispose };
}
