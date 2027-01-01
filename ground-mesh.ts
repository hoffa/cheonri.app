import * as T from "three";
import { spacing, tileSize, vertexHeight } from "./terrain.ts";

// The shared SW–NE diagonal must match heightAt. Use absolute lattice
// coordinates, including on the far side of negative chunk boundaries.
export function groundMesh(
  left: number,
  top: number,
  width = tileSize,
  step = spacing,
) {
  const n = width / step;
  const stride = n + 1;
  const vertices: number[] = [];
  const colors: number[] = [];
  const uv: number[] = [];
  const faces: number[] = [];
  for (let j = 0; j <= n; j++) {
    for (let i = 0; i <= n; i++) {
      const x = left + i * step;
      const z = top + j * step;
      const y = vertexHeight(x, z);
      vertices.push(x, y, z);
      uv.push(i / n, 1 - j / n);
      const dx =
        (vertexHeight(x + step, z) - vertexHeight(x - step, z)) / (2 * step);
      const dz =
        (vertexHeight(x, z + step) - vertexHeight(x, z - step)) / (2 * step);
      const light = Math.max(
        0.36,
        Math.min(1.35, 1 + (dx - dz) * 0.6 - (dx * dx + dz * dz) * 0.8),
      );
      colors.push(light, light, light);
      if (i < n && j < n) {
        const a = j * stride + i;
        faces.push(a, a + stride, a + 1, a + 1, a + stride, a + stride + 1);
      }
    }
  }

  const mesh = new T.BufferGeometry();
  mesh.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  mesh.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  mesh.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  mesh.setIndex(faces);
  mesh.computeBoundingBox();

  return mesh;
}
