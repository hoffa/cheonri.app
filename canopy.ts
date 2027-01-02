import * as T from "three";
import type { Model } from "./model.ts";

// Small, connected marks read as pairs of leaves on the shared pixel grid.
// Each texel stores a linear multiplier, balanced around the base leaf tint.
const size = 32;
const neutral = 204;
export function canopyMap() {
  const data = new Uint8Array(size * size * 4).fill(255);

  function dot(x: number, y: number, value: number) {
    const index = 4 * ((y % size) * size + (x % size));
    data.fill(value, index, index + 3);
  }

  for (let i = 0; i < size * size; i++) {
    data.fill(neutral, i * 4, i * 4 + 3);
  }

  let seed = 53;

  function random() {
    seed = (seed * 16807) % 2147483647;

    return seed / 2147483647;
  }

  for (let i = 0; i < 72; i++) {
    const x = Math.floor(random() * size);
    const y = Math.floor(random() * size);
    const tint = i % 2 ? 255 : 149;
    dot(x, y, tint);
    dot(x + 1, y, tint);
    if (i % 3 !== 0) {
      dot(x + 1, y + 1, tint);
    }
  }

  // A quiet patch at the origin keeps timber at its original colour.
  for (const x of [0, size - 1]) {
    for (const y of [0, size - 1]) {
      dot(x, y, neutral);
    }
  }

  const texture = new T.DataTexture(data, size, size);
  texture.wrapS = T.RepeatWrapping;
  texture.wrapT = T.RepeatWrapping;
  texture.magFilter = T.NearestFilter;
  texture.minFilter = T.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;

  return texture;
}

// Project in tree-local space, including height so steep sides have grain.
// Coincident vertices share UVs even across the facets of separate tufts.
export function finishTree(model: Model, firstLeaf: number) {
  const geometry = model.finish();
  const positions = geometry.getAttribute("position");
  const colors = geometry.getAttribute("color");
  const uv = new T.BufferAttribute(new Float32Array(positions.count * 2), 2);
  for (let i = 0; i < positions.count; i++) {
    if (i >= firstLeaf) {
      const y = positions.getY(i);
      uv.setXY(
        i,
        (positions.getX(i) + y * 0.36) * 0.47,
        (positions.getZ(i) - y * 0.63) * 0.47,
      );
    }

    const gain = 255 / neutral;
    colors.setXYZ(
      i,
      colors.getX(i) * gain,
      colors.getY(i) * gain,
      colors.getZ(i) * gain,
    );
  }

  geometry.setAttribute("uv", uv);

  return geometry;
}
