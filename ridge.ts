import * as T from "three";
import { Model } from "./model.ts";
import { scenery, type Season } from "./seasons.ts";
import {
  patchLength,
  profile,
  trailhead,
  summit,
  nearbyPatches,
} from "./mountain.ts";

const stone = new T.IcosahedronGeometry(0.5);
type Point = [number, number, number];

// Each patch can be regenerated in isolation. Sample both sides of a seam
// at the same world distance, including the irregular granite shoulders.
export function ridgeGeometry(index: number, season: Season) {
  const m = new Model();
  let seed = 377 * (index + 1);
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const palette = scenery[season];
  const grass = new T.Color(palette.grass).getHex();
  const path = new T.Color(palette.path).getHex();
  const snow = season === "winter";
  const leaf = snow ? grass : 0x95b457;
  function triangle(a: Point, b: Point, c: Point, color: number) {
    m.vertices.push(...a, ...b, ...c);
    const tint = new T.Color(color);
    for (let i = 0; i < 3; i++) {
      m.colors.push(tint.r, tint.g, tint.b);
    }
  }
  function row(d: number): Point[] {
    const { y: level, z } = profile(d);
    const drop = Math.max(0, d - last - 3);
    const y = level - drop * drop * 0.42;
    const x = trailhead - d;
    const crag = Math.sin(d * 0.65) + 0.55 * Math.cos(d * 1.37);
    const exposure = Math.max(0, Math.min(1, (d - 60) / 80, (380 - d) / 45));
    const width = 1.55 + 0.1 * Math.sin(d * 3.4);
    const lip = 3.4 + 0.32 * crag + Math.max(0, 1 - Math.abs(d - last) / 9);
    const back = Math.min(1, Math.max(0, (d - last + 16) / 10));
    return [
      [x, y - 14, z - 11],
      [x, y + exposure * 1.7 - back * 3, z - 6.7 + crag],
      [x, y + exposure * 0.6 - back * 0.55, z - 4.2],
      [x, y, z - 2.4],
      [x, y, z - width],
      [x, y, z + width],
      [x, y, z + lip],
      [x, y - 1.8, z + lip + 0.55],
      [x, y - 16, z + lip + 4],
    ];
  }
  const start = index * patchLength;
  const last = trailhead - summit;
  const end = start + patchLength + (start + patchLength === last ? 11 : 0);
  for (let d = start; d < end; d++) {
    const a = row(d);
    const b = row(d + 1);
    const granite = random() < 0.5 ? 0x767071 : 0x686268;
    const colors = [
      granite,
      grass,
      snow ? grass : 0x728653,
      grass,
      path,
      grass,
      0x93887a,
      granite,
    ];
    for (const [j, tint] of colors.entries()) {
      const p = a[j];
      const q = b[j];
      const r = b[j + 1];
      const s = a[j + 1];
      if (p && q && r && s) {
        triangle(p, q, r, tint);
        triangle(p, r, s, tint);
      }
    }
    if (d > last + 3) {
      continue;
    }
    const { y, z } = profile(d + 0.5);
    const x = trailhead - d - 0.5;
    const side = random() < 0.5 ? -1 : 1;
    const peak = d > last - 14;
    const exposed = d > 115;
    const rock = exposed ? 0x898687 : 0x858365;
    // Broken flagstones and scattered gravel along the walking line.
    for (let k = 0; k < 6; k++) {
      const offset = (random() - 0.5) * 3.5;
      m.add(
        x,
        y + 0.014,
        z + offset,
        0.08,
        0.055,
        random() * 0.26 + 0.07,
        k % 2 ? 0xbaa27f : 0xf2d39e,
        stone,
      );
    }
    if (d % 3 === 0 || peak) {
      m.add(
        x,
        y + 0.018,
        z + side * 0.41,
        0.54,
        0.19,
        1.42,
        random() < 0.5 ? 0xbfac96 : 0xd0bfa7,
        stone,
      );
    }
    for (const sign of [-1, 1]) {
      const width = random() * 0.8 + 0.45;
      const h =
        sign === -1 && exposed && !peak ? random() * 1.8 + 1 : width * 0.75;
      const at = z + sign * (2.58 + random() * 0.59);
      m.add(x, y + 0.06, at, width * 1.9, h * 1.6, width * 1.5, rock, stone);
      if (snow) {
        m.add(
          x,
          y + h * 0.55,
          at,
          width * 1.5,
          h * 0.58,
          width * 1.22,
          0xf2f6fb,
          stone,
        );
      }
      if (random() < 0.66) {
        const shrub = z + sign * (1.85 + random() * 0.47);
        m.add(
          x,
          y + 0.08,
          shrub,
          0.81,
          0.54,
          0.56,
          snow ? grass : 0x537846,
          stone,
        );
        m.add(
          x,
          y + 0.22,
          shrub,
          0.56,
          0.33,
          0.42,
          d % 4 === 0 ? palette.plum[1] : leaf,
          stone,
        );
      }
    }
    if ((!peak && d % (exposed ? 9 : 5) === 2) || d === last - 6) {
      const at = z - (peak ? 3.3 : 4.5);
      // Windswept red pines thin out near the summit.
      const h = exposed ? 2.6 : 3.15 + random();
      m.add(x, y + h * 0.39, at, 0.24, h * 1.3, 0.23, 0x754735);
      for (let k = 0; k < 3; k++) {
        const dx = (k - 1) * 0.88;
        const top = y + h - Math.abs(dx) * (k === 0 ? 1 : 0.62);
        m.add(x + dx * 0.5, top - 0.29, at, 1, 0.16, 0.16, 0x734431);
        m.add(x + dx, top, at, 2.95, 1.29, 2.75, 0x265643, stone);
        m.add(
          x + dx,
          top + 0.31,
          at,
          2.41,
          0.84,
          2.2,
          snow ? grass : 0x4e8052,
          stone,
        );
      }
    }
    if (d % 48 === 12 || d === last + 2) {
      const top = d > last;
      const at = top ? z : z + 2.37;
      for (let i = 0; i < (top ? 9 : 5); i++) {
        const w = (top ? 2 : 1.05) - i * 0.19;
        m.add(
          x + random() * 0.13,
          y + 0.11 + i * 0.21,
          at,
          w,
          0.48,
          w * 0.85,
          i % 2 ? 0x94867a : 0x625d58,
          stone,
        );
      }
    }
  }
  return m.finish();
}

export function ridge(group: T.Group, solid: T.MeshLambertMaterial) {
  const patches = new Map<number, T.Mesh>();
  let previous = Infinity;
  let current: Season = "spring";
  return (x: number, season: Season) => {
    const cell = Math.floor((trailhead - x) / patchLength);
    if (previous === cell && current === season) {
      return;
    }
    previous = cell;
    const needed = nearbyPatches(x);
    for (const [id, mesh] of patches) {
      if (current !== season || !needed.includes(id)) {
        group.remove(mesh);
        mesh.geometry.dispose();
        patches.delete(id);
      }
    }
    current = season;
    for (const id of needed) {
      if (!patches.has(id)) {
        const mesh = new T.Mesh(ridgeGeometry(id, season), solid);
        group.add(mesh);
        patches.set(id, mesh);
      }
    }
  };
}
