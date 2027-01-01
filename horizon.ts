import { river } from "./content/landscape.ts";
import * as T from "three";
import { spacing, tileSize, vertexHeight, riverX } from "./terrain.ts";
import type { Season } from "./seasons.ts";
import type { Direction } from "./walk.ts";

// The inner perimeter follows every vertex of the high-detail window.
// The same number of samples covers progressively larger squares beyond it.
export const radius = 2;
const inner = tileSize * (radius + 0.5);
const subdivisions = (2 * inner) / spacing;
const rings = [
  inner,
  86,
  94,
  104,
  116,
  132,
  152,
  180,
  216,
  260,
  320,
  396,
  490,
  610,
  760,
  960,
  1216,
  1512,
  1900,
  2400,
  3100,
  4100,
];
export function distantLand() {
  const points = rings.length * 4 * subdivisions;
  const positions = new T.BufferAttribute(new Float32Array(points * 3), 3);
  const colors = new T.BufferAttribute(new Float32Array(points * 3), 3);
  const faces: number[] = [];
  const stride = 4 * subdivisions;
  for (let j = 0; j < rings.length - 1; j++) {
    for (let i = 0; i < stride; i++) {
      const a = j * stride + i;
      const b = j * stride + ((i + 1) % stride);
      faces.push(a, b, a + stride, b, b + stride, a + stride);
    }
  }
  const mesh = new T.BufferGeometry();
  mesh.setAttribute("position", positions);
  mesh.setAttribute("color", colors);
  mesh.setIndex(faces);
  const shade = new T.Color();
  const normal = new T.Vector3();
  const a = new T.Vector3();
  const b = new T.Vector3();
  let key = "";
  function update(player: Direction, season: Season) {
    const x = tileSize * Math.round(player.x / tileSize);
    const z = tileSize * Math.round(player.z / tileSize);
    const next = [x, z, season].join("/");
    if (next === key) {
      return;
    }
    key = next;
    let n = 0;
    for (const r of rings) {
      for (let side = 0; side < 4; side++) {
        for (let i = 0; i < subdivisions; i++) {
          const t = ((2 * i) / subdivisions - 1) * r;
          const dx = side % 2 === 0 ? t : r;
          const dz = side % 2 === 0 ? -r : t;
          const sign = side < 2 ? 1 : -1;
          const u = x + sign * dx;
          const v = z + sign * dz;
          const y = vertexHeight(u, v);
          positions.setXYZ(n, u, y, v);
          shade.setHex(0x729452);
          if (season === "autumn") {
            shade.setHex(0xb88c4f);
          }
          if (y > 360) {
            shade.lerp(rock, Math.min(1, (y - 360) / 240));
          }
          if (season === "winter") {
            shade.setHex(0xe4edf2);
          }
          if (Math.abs(u - riverX(v)) < river.halfWidth) {
            shade.setHex(0x4e9096);
          }
          colors.setXYZ(n++, shade.r, shade.g, shade.b);
        }
      }
    }
    // Shade folds from adjacent samples without more height queries.
    for (let i = 0; i < points - stride; i++) {
      const j = (i + 1) % stride === 0 ? i + 1 - stride : i + 1;
      normal.fromBufferAttribute(positions, i);
      a.fromBufferAttribute(positions, j).sub(normal);
      b.fromBufferAttribute(positions, i + stride).sub(normal);
      normal.crossVectors(a, b).normalize();
      const light = Math.max(0.4, normal.y + (normal.z - normal.x) * 0.78);
      colors.setXYZ(
        i,
        colors.getX(i) * light,
        colors.getY(i) * light,
        colors.getZ(i) * light,
      );
    }
    positions.needsUpdate = true;
    colors.needsUpdate = true;
  }
  const rock = new T.Color(0x867e79);
  return { mesh, update };
}

export function outlook(scene: T.Scene, group: T.Group, tint: T.Color) {
  const camera = new T.PerspectiveCamera(68, 1, 0.19, 5700);
  const land = distantLand();
  const material = new T.MeshBasicMaterial({ vertexColors: true });
  material.color = tint;
  const far = new T.Mesh(land.mesh, material);
  far.frustumCulled = false;
  group.add(far);
  const haze = new T.FogExp2(0xc5dbdb, 0.00048);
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
  return (active: boolean, p: Direction, yaw: number, season: Season) => {
    far.visible = active;
    dome.visible = active;
    scene.fog = active ? haze : null;
    if (!active) {
      return;
    }
    land.update(p, season);
    haze.color.setHex(0xcededc).multiply(tint);
    const aspect = innerWidth / innerHeight;
    if (camera.aspect !== aspect) {
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
    }
    const d = aspect < 1 ? 7.6 : 6.6;
    const x = d * Math.sin(yaw);
    const z = d * Math.cos(yaw);
    const slope = vertexHeight(p.x + x, p.z + z) - vertexHeight(p.x, p.z);
    camera.position.set(
      x,
      3.45 + slope * 0.86 + Math.min(2.5, vertexHeight(p.x, p.z) / 260),
      z,
    );
    camera.lookAt(0, 2.58, 0);
    camera.updateMatrixWorld();
    return camera;
  };
}
