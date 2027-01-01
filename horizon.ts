import * as T from "three";
import { tileSize, tileRadius, detailReach } from "./terrain.ts";
import {
  terrainGrid,
  terrainMaterial,
  firstCoarseStep,
  type Square,
} from "./ground-mesh.ts";
import type { Season } from "./seasons.ts";
import type { Direction } from "./walk.ts";

function square(p: Direction, snap: number, half: number): Square {
  return {
    x: Math.round(p.x / snap) * snap,
    z: Math.round(p.z / snap) * snap,
    half,
  };
}

// Each level snaps to the next coarser lattice. The inner square is cut out
// exactly, even when the two grids shift on different frames.
export function distantLand() {
  // The previous square can shift by half its snap interval. Its entire
  // perimeter must still meet the unmodified inner surface of this grid.
  let innerLimit = tileSize * (tileRadius + 1);
  const levels = Array.from({ length: 6 }, (_, i) => {
    const step = firstCoarseStep * 2 ** i;
    const half = 16 * step;

    const reach = half - step;
    const start = Math.max(innerLimit, reach * 0.76);
    innerLimit = half + step;

    return { ...terrainGrid(32, step, step * 2), step, half, start, reach };
  });

  function update(p: Direction, season: Season) {
    let inside = square(p, tileSize, tileSize * (tileRadius + 0.5));
    for (const level of levels) {
      const bounds = square(p, level.step * 2, level.half);
      level.update(bounds, season, inside);
      inside = bounds;
    }
  }

  return { levels, update };
}

export function outlook(scene: T.Scene, group: T.Group, tint: T.Color) {
  const land = distantLand();
  const far = new T.Group();
  for (const level of land.levels) {
    const part = new T.Mesh(
      level.mesh,
      terrainMaterial(tint, null, level.reach, level.start),
    );
    part.frustumCulled = false;
    far.add(part);
  }

  group.add(far);
  const mist = new T.Color(0xc2d5db);
  const haze = new T.Fog(mist, 0, 1);
  scene.fog = haze;
  const sky = new T.SphereGeometry(5100, 32, 18);
  const vertices = sky.getAttribute("position");
  const colors: number[] = [];
  const blue = new T.Color(0x6faecf);
  const cream = new T.Color(0xffefd3);
  const shade = new T.Color();
  for (let i = 0; i < vertices.count; i++) {
    shade.lerpColors(
      cream,
      blue,
      Math.min(1, Math.max(0, vertices.getY(i) / 2800)),
    );
    shade.lerp(mist, 1 - T.MathUtils.smoothstep(vertices.getY(i), -870, 600));
    colors.push(shade.r, shade.g, shade.b);
  }

  sky.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  const dome = new T.Mesh(
    sky,
    new T.MeshBasicMaterial({
      side: T.BackSide,
      vertexColors: true,
      fog: false,
      depthWrite: false,
    }),
  );
  dome.material.color = tint;
  dome.renderOrder = 3;
  scene.add(dome);

  return (active: boolean, p: Direction, season: Season, camera: T.Camera) => {
    far.visible = active;
    dome.visible = active;
    // Fog uses camera depth. Move both limits with zoom and open up
    // longer views as the player climbs above the valley floor.
    const distance = camera.position.length();
    haze.near = distance + 20;
    haze.far =
      distance + detailReach * 1.45 + Math.max(0, -group.position.y) * 3;
    haze.color.copy(mist).multiply(tint);
    if (!active) {
      return;
    }

    land.update(p, season);
  };
}
