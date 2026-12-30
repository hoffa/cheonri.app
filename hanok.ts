import * as T from "three";
import { houses, type Style } from "./layout.ts";

// Append rigid parts to one colored mesh. Repeated houses share that geometry.
const cube = new T.BoxGeometry().toNonIndexed();
const jar = new T.DodecahedronGeometry(0.5);
const cylinder = new T.CylinderGeometry(0.5, 0.5, 1, 10).toNonIndexed();
class Model {
  vertices: number[] = [];
  colors: number[] = [];
  add(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    tint: number,
    shape = cube,
  ) {
    const color = new T.Color(tint);
    const p = shape.getAttribute("position");
    for (let i = 0; i < p.count; i++) {
      this.vertices.push(
        x + w * p.getX(i),
        y + h * p.getY(i),
        z + d * p.getZ(i),
      );
      this.colors.push(color.r, color.g, color.b);
    }
  }
  finish() {
    const geometry = new T.BufferGeometry();
    geometry.setAttribute(
      "position",
      new T.Float32BufferAttribute(this.vertices, 3),
    );
    geometry.setAttribute(
      "color",
      new T.Float32BufferAttribute(this.colors, 3),
    );
    geometry.computeVertexNormals();
    return geometry;
  }
}

function roof(m: Model, style: Style) {
  const { width, depth, height } = houses[style];
  const tile = style === "giwa";
  const w = width / 2 + 0.76;
  const d = depth / 2 + 0.73;
  const end = w - d * 0.84;
  const base = tile ? 0x283447 : 0xc48738;
  const trim = tile ? 0x465265 : 0xe4ad56;
  // Each slope runs from ridge (v=0) to eave (v=1). Giwa corners
  // sweep up, while the straw slopes have convex shoulders and rope bands.
  for (let side = 0; side < 4; side++) {
    const sign = side < 2 ? 1 : -1;
    function point(u: number, v: number, offset = 0) {
      const span = end + (w - end) * v;
      const y =
        height +
        offset +
        (tile
          ? 1.59 * (1 - v) ** 2 + 0.44 * u ** 4 * (0.3 + 0.7 * v)
          : 1.36 * (1 - v ** 1.72) + 0.06 * u ** 2);
      return [
        (side % 2 ? span : span * u) * sign,
        y,
        (side % 2 ? -u : 1) * d * v * sign,
      ];
    }
    function quad(
      a: number[],
      b: number[],
      c: number[],
      e: number[],
      tint: number,
    ) {
      m.vertices.push(...a, ...b, ...c, ...a, ...c, ...e);
      const color = new T.Color(tint);
      for (let k = 0; k < 6; k++) {
        m.colors.push(color.r, color.g, color.b);
      }
    }
    const shortSide = tile ? 16 : 7;
    const longSide = tile ? 28 : 10;
    const n = side % 2 ? shortSide : longSide;
    for (let i = 0; i < n; i++) {
      const straw = i % 3 ? trim : 0xdaa04d;
      const a = (i * 2) / n - 1;
      const b = ((i + 1) * 2) / n - 1;
      for (let j = 0; j < 5; j++) {
        const v = j / 5;
        const t = (j + 1) / 5;
        const rib = a + (b - a) * (tile ? 0.24 : 0.09);
        const shade = tile ? trim : 0xa46d31;
        quad(point(a, v), point(a, t), point(rib, t), point(rib, v), shade);
        const start = !tile && j > 0 ? v + 0.021 : v;
        if (start !== v) {
          quad(
            point(rib, v),
            point(rib, start),
            point(b, start),
            point(b, v),
            shade,
          );
        }
        quad(
          point(rib, start),
          point(rib, t),
          point(b, t),
          point(b, start),
          tile ? base : straw,
        );
      }
      quad(
        point(a, 1),
        point(a, 1, -0.21),
        point(b, 1, -0.21),
        point(b, 1),
        tile ? trim : base,
      );
    }
  }
  m.add(0, height - 0.07, 0, width + 0.62, 0.18, depth + 0.65, 0x4d2e20);
  m.add(
    0,
    height + (tile ? 1.69 : 1.39),
    0,
    end * 2 + 0.35,
    0.22,
    0.34,
    tile ? trim : base,
  );
  if (tile) {
    for (const s of [-1, 1]) {
      m.add(s * end, height + 1.82, 0, 0.27, 0.29, 0.35, trim);
    }
  }
}

export function houseGeometry(style: Style) {
  const m = new Model();
  const { width, depth, bays, height } = houses[style];
  const w = width / 2;
  const d = depth / 2;
  const wood = 0x623727;
  const beam = 0x905331;
  const paper = 0xffdfaa;
  m.add(0, 0.15, 0, width, 0.3, depth, 0x968978);
  m.add(0, 0.35, 0, width, 0.14, depth, beam);
  m.add(
    0,
    height / 2,
    -0.31,
    width - 0.18,
    height - 0.38,
    depth - 0.86,
    0xe9c992,
  );
  for (const s of [-1, 1]) {
    const z = s * (d - 0.1);
    for (const y of [0.5, height - 0.27]) {
      m.add(0, y, z, width + 0.16, 0.17, 0.19, wood);
      m.add(s * (w - 0.1), y, 0, 0.19, 0.17, depth, wood);
    }
    for (const j of [-1, 0, 1]) {
      m.add(s * (w - 0.1), height / 2, j * (d - 0.1), 0.17, height, 0.18, wood);
    }
    // Small paper windows on the end walls.
    for (const side of [-1, 1]) {
      const z = (side * (d - 0.1)) / 2;
      m.add(s * w, 1.61, z, 0.07, 1.09, 1.16, wood);
      m.add(s * (w + 0.05), 1.61, z, 0.05, 0.91, 1, paper);
      for (let j = -1; j <= 1; j++) {
        m.add(s * (w + 0.09), 1.61, z + j * 0.24, 0.04, 0.93, 0.052, wood);
      }
      m.add(s * (w + 0.09), 1.61, z, 0.05, 0.062, 1, wood);
    }
    for (let i = 0; i <= bays; i++) {
      const span = (width - 0.2) / bays;
      const x = 0.1 - w + i * span;
      m.add(x, height / 2, z, 0.174, height, 0.174, wood);
      m.add(x, 0.49, z, 0.245, 0.27, 0.245, 0xa49b87);
      m.add(
        x,
        height - 0.33,
        z,
        0.41,
        0.22,
        0.45,
        style === "giwa" ? 0x337364 : beam,
      );
      if (i === bays) {
        continue;
      }
      const center = x + span / 2;
      const face = s > 0 ? d - 0.69 : -d + 0.08;
      const tall = s > 0 && (i === 1 || (bays === 4 && i === 2));
      const h = tall ? height - 1.1 : 1.06;
      const y = height - 0.64 - h / 2;
      m.add(center, y, face, span - 0.21, h + 0.18, 0.11, wood);
      m.add(center, y, face + s * 0.065, span - 0.36, h, 0.06, paper);
      for (let k = -2; k <= 2; k++) {
        m.add(
          center + (k * (span - 0.36)) / 6,
          y,
          face + s * 0.11,
          k === 0 ? 0.069 : 0.036,
          h,
          0.034,
          beam,
        );
      }
      for (let k = -1; k <= 1; k++) {
        m.add(
          center,
          y + k * h * 0.27,
          face + s * 0.11,
          span - 0.34,
          0.047,
          0.038,
          beam,
        );
      }
    }
  }
  for (let j = 0; j < 3; j++) {
    m.add(
      0,
      0.063 + j * 0.12,
      d + 0.34 - j * 0.15,
      1.62,
      0.126,
      0.19,
      0xbcb09a,
    );
  }
  // Onggi and paper lanterns on the veranda.
  for (let j = 0; j < 2; j++) {
    const x = w - 0.47 - j * 0.51;
    const r = 0.56 - j * 0.14;
    m.add(x, 0.4 + r * 0.5, d - 0.31, r, 1.21 * r, r, 0x663c2e, jar);
    m.add(x, 0.4 + r, d - 0.31, r * 0.83, 0.092, r * 0.83, 0x3b2524, cylinder);
  }
  for (const s of [-1, 1]) {
    const x = s * (w - 0.43);
    m.add(x, height - 0.65, d + 0.085, 0.315, 0.53, 0.315, 0xe64328, cylinder);
    m.add(
      x,
      height - 0.516,
      d + 0.085,
      0.322,
      0.238,
      0.322,
      0x245878,
      cylinder,
    );
    m.add(x, height - 0.926, d + 0.085, 0.26, 0.066, 0.26, wood);
    m.add(x, height - 1.066, d + 0.085, 0.054, 0.23, 0.054, 0xda3924);
  }
  roof(m, style);
  return m.finish();
}
