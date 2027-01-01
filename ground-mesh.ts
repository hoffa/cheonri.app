import * as T from "three";
import {
  spacing,
  tileSize,
  vertexHeight,
  riverX,
  detailReach,
} from "./terrain.ts";

import { river } from "./content/landscape.ts";
import { scenery, type Season } from "./seasons.ts";

export const firstCoarseStep = tileSize / 4;
const rock = new T.Color(0x948b80);
const indigo = new T.Color(0x617e91);
const water = new T.Color(0x4e9096);

// RGB and height travel together. Every grid samples its parent's exact
// triangle plane, including the SW–NE diagonal used by walking.
function surface(x: number, z: number, step: number, season: Season) {
  const y = vertexHeight(x, z);
  const dx =
    (vertexHeight(x + step, z) - vertexHeight(x - step, z)) / (2 * step);
  const dz =
    (vertexHeight(x, z + step) - vertexHeight(x, z - step)) / (2 * step);
  const light = T.MathUtils.clamp(
    1 + (dx - dz) * 0.6 - (dx * dx + dz * dz) * 0.8,
    0.36,
    1.35,
  );
  const color = new T.Color();
  if (step > spacing) {
    color.set(scenery[season].grass);
    if (season !== "winter") {
      color.lerp(rock, T.MathUtils.smoothstep(y, 345, 665));
    }

    color.lerp(indigo, season === "winter" ? 0.08 : 0.16);
    if (Math.abs(x - riverX(z)) < river.halfWidth && step <= 16) {
      color.copy(water);
    }
  }

  return new T.Vector4(color.r * light, color.g * light, color.b * light, y);
}

function parentSurface(step: number, season: Season) {
  const samples = new Map<number, T.Vector4>();

  function at(x: number, z: number) {
    // Keys only live inside this grid and span at most 33 rows.
    const key = (x * 64 + z) / step;
    let point = samples.get(key);
    if (!point) {
      point = surface(x, z, step, season);
      samples.set(key, point);
    }

    return point;
  }

  const result = new T.Vector4();

  return (x: number, z: number) => {
    const a = Math.floor(x / step) * step;
    const b = Math.floor(z / step) * step;
    const u = (x - a) / step;
    const v = (z - b) / step;
    if (u + v <= 1) {
      return result
        .copy(at(a, b))
        .multiplyScalar(1 - u - v)
        .addScaledVector(at(a + step, b), u)
        .addScaledVector(at(a, b + step), v);
    }

    return result
      .copy(at(a + step, b + step))
      .multiplyScalar(u + v - 1)
      .addScaledVector(at(a + step, b), 1 - v)
      .addScaledVector(at(a, b + step), 1 - u);
  };
}

export type Square = { x: number; z: number; half: number };
export function terrainGrid(cells: number, step: number, parentStep: number) {
  const stride = cells + 1;
  const count = stride ** 2;
  const mesh = new T.BufferGeometry();
  const position = new T.BufferAttribute(new Float32Array(count * 3), 3);
  const color = new T.BufferAttribute(new Float32Array(count * 3), 3);
  const parent = new T.BufferAttribute(new Float32Array(count * 4), 4);
  const faces = new T.BufferAttribute(new Uint16Array(cells * cells * 6), 1);
  mesh.setAttribute("position", position);
  mesh.setAttribute("color", color);
  mesh.setAttribute("coarse", parent);
  mesh.setIndex(faces);
  if (step === spacing) {
    const uv = new T.BufferAttribute(new Float32Array(count * 2), 2);
    for (let i = 0; i < count; i++) {
      uv.setXY(i, (i % stride) / cells, 1 - Math.floor(i / stride) / cells);
    }

    mesh.setAttribute("uv", uv);
  }

  let last: Square | undefined;
  let previousSeason: Season | undefined;
  let hole: Square | undefined;

  function update(bounds: Square, season: Season, inside?: Square) {
    const moved = last?.x !== bounds.x || last.z !== bounds.z;
    if (moved || season !== previousSeason) {
      const coarse = parentSurface(parentStep, season);
      for (let i = 0; i < count; i++) {
        const x = bounds.x - bounds.half + (i % stride) * step;
        const z = bounds.z - bounds.half + Math.floor(i / stride) * step;
        const fine = surface(x, z, step, season);
        const target = coarse(x, z);
        position.setXYZ(i, x, fine.w, z);
        color.setXYZ(i, fine.x, fine.y, fine.z);
        parent.setXYZW(i, target.x, target.y, target.z, target.w);
      }

      position.needsUpdate = true;
      color.needsUpdate = true;
      parent.needsUpdate = true;
      previousSeason = season;
      last = bounds;
    }
    if (!moved && inside?.x === hole?.x && inside?.z === hole?.z) {
      return;
    }

    hole = inside;
    let n = 0;
    for (let j = 0; j < cells; j++) {
      for (let i = 0; i < cells; i++) {
        const a = j * stride + i;
        if (
          inside &&
          Math.abs(position.getX(a) + step / 2 - inside.x) < inside.half &&
          Math.abs(position.getZ(a) + step / 2 - inside.z) < inside.half
        ) {
          continue;
        }

        faces.array[n++] = a;
        faces.array[n++] = a + stride;
        faces.array[n++] = a + 1;
        faces.array[n++] = a + 1;
        faces.array[n++] = a + stride;
        faces.array[n++] = a + stride + 1;
      }
    }

    faces.needsUpdate = true;
    mesh.setDrawRange(0, n);
  }

  return { mesh, update };
}

export function groundMesh(
  left: number,
  top: number,
  season: Season = "spring",
) {
  const grid = terrainGrid(tileSize / spacing, spacing, firstCoarseStep);
  const half = tileSize / 2;
  grid.update({ x: left + half, z: top + half, half }, season);

  return grid.mesh;
}

// Interpolate only the outer band, leaving all nearby heights untouched.
// The square metric guarantees that corners and edges meet at the same level.
export function terrainMaterial(
  tint: T.Color,
  map: T.Texture | null = null,
  reach = detailReach,
  start = reach * 0.76,
) {
  const material = new T.MeshBasicMaterial({ map, vertexColors: true });
  material.color = tint;
  material.onBeforeCompile = (shader) => {
    shader.uniforms["blendStart"] = { value: start };
    shader.uniforms["reach"] = { value: reach };
    shader.vertexShader =
      `
    attribute vec4 coarse;
    uniform float reach;
    uniform float blendStart;
    varying vec4 transition;
 ` +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `
    #include <begin_vertex>
    vec2 offset = abs((modelMatrix * vec4(position,1.)).xz);
    float weight = smoothstep(blendStart, reach, max(offset.x,offset.y));
    transformed.y = mix(position.y,coarse.w,weight);
    transition = vec4(coarse.rgb,weight);
 `,
      );
    shader.fragmentShader =
      "varying vec4 transition;\n" +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `
    #include <color_fragment>
    diffuseColor.rgb = mix(diffuseColor.rgb,diffuse*transition.rgb,transition.a);
 `,
      );
  };

  return material;
}
