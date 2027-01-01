import * as T from "three";
import { spacing, vertexHeight } from "./terrain.ts";
import { villageFloor } from "./content/landscape.ts";
import { raisedSurfaces } from "./crossings.ts";

// A small patch of the actual ground under a moving texture. Vertices stay
// on the terrain lattice while UVs slide with the centre. Outside the mask
// the texture clamps to a transparent rim.
export function groundStamp(radius: number, material: T.MeshBasicMaterial) {
  const cells = Math.ceil((2 * radius) / spacing) + 1;
  const capacity = cells * cells + raisedSurfaces.length;
  const positions = new T.BufferAttribute(new Float32Array(capacity * 12), 3);
  const uv = new T.BufferAttribute(new Float32Array(capacity * 8), 2);
  const indices: number[] = [];
  for (let i = 0; i < capacity * 4; i += 4) {
    indices.push(i, i + 2, i + 1, i + 1, i + 2, i + 3);
  }

  const geometry = new T.BufferGeometry();
  geometry.setIndex(indices);
  geometry.setAttribute("position", positions);
  geometry.setAttribute("uv", uv);
  const mesh = new T.Mesh(geometry, material);
  mesh.frustumCulled = false;
  const heights = new Float32Array((cells + 1) ** 2);
  let left = NaN;
  let top = NaN;
  let count = 0;
  let centerX = NaN;
  let centerZ = NaN;

  function vertex(x: number, y: number, z: number) {
    positions.setXYZ(count, x, y + 0.016, z);
    uv.setXY(
      count,
      0.5 + (x - centerX) / (radius * 2),
      0.5 - (z - centerZ) / (radius * 2),
    );
    count++;
  }

  function flat(
    x: number,
    z: number,
    right: number,
    bottom: number,
    y: number,
  ) {
    vertex(x, y, z);
    vertex(right, y, z);
    vertex(x, y, bottom);
    vertex(right, y, bottom);
  }

  function terrain(west: number, north: number, east: number, south: number) {
    const x0 = Math.floor(west / spacing) * spacing;
    const z0 = Math.floor(north / spacing) * spacing;
    const stride = cells + 1;
    if (x0 !== left || z0 !== top) {
      left = x0;
      top = z0;
      for (let i = 0; i < heights.length; i++) {
        heights[i] = vertexHeight(
          left + (i % stride) * spacing,
          top + Math.floor(i / stride) * spacing,
        );
      }
    }

    for (let j = 0; top + j * spacing < south; j++) {
      for (let i = 0; left + i * spacing < east; i++) {
        const x = left + i * spacing;
        const z = top + j * spacing;
        const a = j * stride + i;
        vertex(x, heights[a] ?? 0, z);
        vertex(x + spacing, heights[a + 1] ?? 0, z);
        vertex(x, heights[a + stride] ?? 0, z + spacing);
        vertex(x + spacing, heights[a + stride + 1] ?? 0, z + spacing);
      }
    }
  }

  function place(x: number, z: number) {
    if (x === centerX && z === centerZ) {
      return;
    }

    centerX = x;
    centerZ = z;
    count = 0;
    const west = x - radius;
    const east = x + radius;
    const north = z - radius;
    const south = z + radius;
    if (
      west >= villageFloor.west &&
      east <= villageFloor.east &&
      north >= villageFloor.north &&
      south <= villageFloor.south
    ) {
      flat(west, north, east, south, 0);
    } else {
      terrain(west, north, east, south);
    }

    for (const surface of raisedSurfaces) {
      if (
        Math.abs(surface.x - x) >= radius + surface.halfX ||
        Math.abs(surface.z - z) >= radius + surface.halfZ
      ) {
        continue;
      }

      flat(
        Math.max(west, surface.x - surface.halfX),
        Math.max(north, surface.z - surface.halfZ),
        Math.min(east, surface.x + surface.halfX),
        Math.min(south, surface.z + surface.halfZ),
        surface.y,
      );
    }

    geometry.setDrawRange(0, (count / 4) * 6);
    positions.needsUpdate = true;
    uv.needsUpdate = true;
  }

  return { mesh, place };
}
