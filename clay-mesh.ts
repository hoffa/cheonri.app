import * as T from "three";
import { rings, thickness, type Profile } from "./simulation/pottery.ts";

// Revolve one continuous cross-section from the foot, over the lip and
// back down to the inner floor. Keep the index and attribute buffers stable.
export function clayMesh(segments: number, levels: number) {
  const rows = levels * 2 + 3;
  const vertices = rows * segments;
  const geometry = new T.BufferGeometry();
  const position = new T.BufferAttribute(new Float32Array(vertices * 3), 3);
  const normal = new T.BufferAttribute(new Float32Array(vertices * 3), 3);
  const color = new T.BufferAttribute(new Float32Array(vertices * 3), 3);
  const indices: number[] = [];
  const circle = Array.from({ length: segments }, (_, i) => {
    const a = (2 * Math.PI * i) / segments;

    return { x: Math.sin(a), z: Math.cos(a) };
  });
  for (let row = 0; row < rows; row++) {
    for (let j = 0; j < segments; j++) {
      const a = row * segments + j;
      const b = row * segments + ((j + 1) % segments);
      if (row < rows - 1) {
        indices.push(a, b, a + segments, b, b + segments, a + segments);
      }

      const angle = (2 * Math.PI * j) / segments;
      const grain =
        1 +
        0.04 * Math.sin(row * 1.6 + Math.cos(angle)) +
        0.022 * Math.cos(j * 3 + row) +
        0.035 * Math.sin(angle * 3 + row * 0.08);
      const shade = row > levels + 1 ? 0.59 : 1;
      const tone = grain * shade * (row < 4 ? 0.82 : 1);
      color.setXYZ(a, tone, tone, tone);
    }
  }

  geometry.setIndex(indices);
  geometry.setAttribute("position", position);
  geometry.setAttribute("normal", normal);
  geometry.setAttribute("color", color);
  geometry.boundingSphere = new T.Sphere(new T.Vector3(0, 75, 0), 145);
  const radius = new Float32Array(rows);
  const heights = new Float32Array(rows);

  function update(profile: Profile) {
    const { height, radii } = profile;
    for (let i = 0; i < levels; i++) {
      const t = i / (levels - 1);
      const r = radii[Math.round(t * (rings - 1))] ?? 60;
      const outer = i + 1;
      const inner = rows - 2 - i;
      radius[outer] = r - (i === 0 ? 2 : 0);
      heights[outer] = height * t;
      // Sample the outside at the same elevation as the raised inner floor.
      // A tapered foot would otherwise let the inside poke through.
      const innerY = 9 + (height - 9) * t;
      const sample = (innerY / height) * (rings - 1);
      const low = Math.floor(sample);
      const first = radii[low] ?? r;
      const wall = first + ((radii[low + 1] ?? first) - first) * (sample - low);
      radius[inner] = wall - thickness(height, wall);
      heights[inner] = innerY;
    }

    const edge = radii[rings - 1] ?? 60;
    const half = thickness(height, edge) / 2;
    radius[levels + 1] = edge - half;
    heights[levels + 1] = height + half * 0.78;
    heights[rows - 1] = 9;

    for (let row = 0; row < rows; row++) {
      const prev = Math.max(0, row - 1);
      const next = Math.min(rows - 1, row + 1);
      const dr = (radius[next] ?? 0) - (radius[prev] ?? 0);
      const dy = (heights[next] ?? 0) - (heights[prev] ?? 0);
      const length = Math.hypot(dr, dy) || 1;
      const r = radius[row] ?? 0;
      for (const [j, { x, z }] of circle.entries()) {
        const k = row * segments + j;
        position.setXYZ(k, r * x, heights[row] ?? 0, r * z);
        normal.setXYZ(
          k,
          (x * dy) / length,
          r === 0 && row > 0 ? 1 : -dr / length,
          (z * dy) / length,
        );
      }
    }

    position.needsUpdate = true;
    normal.needsUpdate = true;
  }

  return { geometry, update };
}
