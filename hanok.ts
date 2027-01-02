import { clothCounter } from "./street.ts";
import { Architecture } from "./architecture.ts";
import { deck, stairs, tableZ, pavilionStep } from "./pavilion.ts";
import * as T from "three";
import { paperTint, type Pane } from "./window-light.ts";
import { houses, type Style } from "./buildings.ts";

const produce = new T.IcosahedronGeometry(0.5);
const jar = new T.DodecahedronGeometry(0.5);
const cylinder = new T.CylinderGeometry(0.5, 0.5, 1, 10).toNonIndexed();

// The top is the walkable surface. Attach the rim to its edges without
// putting another face under the wood or an individual box around each board.
function maru(
  m: Architecture,
  width: number,
  depth: number,
  top: number,
  timber: number,
) {
  const w = width / 2;
  const d = depth / 2;
  const bottom = top - 0.14;
  for (const s of [-1, 1]) {
    m.quad(
      [-s * w, top, s * d],
      [-s * w, bottom, s * d],
      [s * w, bottom, s * d],
      [s * w, top, s * d],
      timber,
    );
    m.quad(
      [s * w, top, s * d],
      [s * w, bottom, s * d],
      [s * w, bottom, -s * d],
      [s * w, top, -s * d],
      timber,
    );
  }

  const columns = Math.round(width / 1.9);
  const rows = Math.round(depth / 2);
  for (let i = 0; i < columns; i++) {
    const x = (width * i) / columns - w;
    const right = (width * (i + 1)) / columns - w;
    for (let j = 0; j < rows; j++) {
      const z = (depth * j) / rows - d;
      const front = (depth * (j + 1)) / rows - d;
      m.panel(
        "maru",
        [x, top, z],
        [x, top, front],
        [right, top, front],
        [right, top, z],
        (i + j) % 2 ? 0xfff9ef : 0xffffff,
      );
    }
  }
}

export function roof(m: Architecture, style: Style) {
  const { width, depth, height } = houses[style];
  // Bake cool shade into the existing wall and post vertices before
  // adding the roof. Paper panes stay independent for the dusk animation.
  const paper = new T.Color(paperTint);
  const wallColor = new T.Color();
  for (let i = 0; i < m.vertices.length; i += 3) {
    wallColor.fromArray(m.colors, i);
    if (wallColor.equals(paper)) {
      continue;
    }

    const shade = T.MathUtils.smoothstep(
      m.vertices[i + 1] ?? 0,
      height - 1.32,
      height,
    );
    wallColor.r *= 1 - 0.29 * shade;
    wallColor.g *= 1 - 0.23 * shade;
    wallColor.b *= 1 - 0.12 * shade;
    wallColor.toArray(m.colors, i);
  }

  const tile = style !== "choga";
  const w = width / 2 + 0.76;
  const d = depth / 2 + 0.73;
  const end = w - d * 0.84;
  const base = tile ? 0x283447 : 0xc48738;
  const trim = tile ? 0x465265 : 0xe4ad56;
  // Each slope runs from ridge (v=0) to eave (v=1). Giwa corners
  // sweep up, while the straw slopes have convex shoulders and rope bands.
  for (let side = 0; side < 4; side++) {
    const sign = side < 2 ? 1 : -1;

    function point(u: number, v: number, offset = 0): [number, number, number] {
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

    // Tessellate the curve independently of the number of tiles.
    const hip = side % 2 === 1;
    const mainPattern = tile ? "giwa" : "thatch";
    const hipPattern = tile ? "hip" : "strawHip";
    const pattern = hip ? hipPattern : mainPattern;
    // Project across the physical slope so straight ribs stay aligned
    // through every triangle, including the narrowing hips at the ridge.
    const spanAt = (v: number) => (hip ? v : (end + (w - end) * v) / w);
    const sections = hip ? 8 : 12;
    const n = tile ? sections : 4;
    for (let i = 0; i < n; i++) {
      const a = (2 * i) / n - 1;
      const b = (2 * (i + 1)) / n - 1;
      for (let j = 0; j < 5; j++) {
        const v = j / 5;
        const t = (j + 1) / 5;
        m.panel(
          pattern,
          point(a, v),
          point(a, t),
          point(b, t),
          point(b, v),
          0xffffff,
          {
            left: i / n,
            right: (i + 1) / n,
            top: v,
            bottom: t,
            upperSpan: spanAt(v),
            lowerSpan: spanAt(t),
          },
        );
      }

      m.quad(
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

export function houseGeometry(style: Style, panes: Pane[] = []) {
  const m = new Architecture();
  const { width, depth, bays, height } = houses[style];
  const w = width / 2;
  const d = depth / 2;
  if (style === "jeongja") {
    for (const s of [-1, 1]) {
      m.add(0, 2.78, s * (d - 0.25), width, 0.22, 0.25, 0x238377);
      m.add(0, 2.66, s * (d - 0.25), width, 0.056, 0.26, 0xe3bd55);
      for (let i = -6; i <= 6; i++) {
        m.add(i * 0.41, 2.79, s * (d - 0.25), 0.13, 0.125, 0.27, 0xffca84);
      }
    }

    roof(m, style);

    return m.finish();
  }
  if (style === "cloth" || style === "produce") {
    const fabric = style === "cloth";
    for (const side of [-1, 1]) {
      m.add(side * (w - 0.12), 1.27, 0, 0.13, 2.54, 0.14, 0x613b23);
      m.add(0, 0.51, side * 0.69, width - 0.22, 0.86, 0.16, 0x85452c);
    }

    m.add(0, 1, 0, width, 0.16, 1.79, 0xc48852);
    const awning = fabric ? 0x375897 : 0xb54835;
    for (let i = -5; i <= 5; i++) {
      const x = i * 0.44;
      const color = i % 2 ? awning : 0xffe7b0;
      m.add(x, height, 0, 0.44, 0.13, 2.58, color);
      m.add(x, height - 0.175, 1.21, 0.437, 0.3, 0.13, color);
    }

    for (let i = -2; i <= 2; i++) {
      const x = i * 0.72;
      if (fabric) {
        const tint =
          [0xe17376, 0xffbd37, 0x298e86, 0x73528c, 0x446091][i + 2] ?? 0xf6ceb1;
        m.add(x, 1.2, 0, 0.59, 0.26, 1.77, tint);
        m.add(x, 0.91, 0.92, 0.59, 0.74, 0.1, tint);
        m.add(x, 0.65, 0.99, 0.59, 0.065, 0.065, 0xffe5ae);
      } else {
        m.add(x, 1.17, 0.19, 0.66, 0.25, 0.97, 0xbb7c37);
        for (let j = 0; j < 6; j++) {
          m.add(
            x + ((j % 2) - 0.5) * 0.29,
            1.36,
            0.18 + (Math.floor(j / 2) - 1) * 0.294,
            0.31,
            0.31,
            0.3,
            [0xd53d27, 0xf79227, 0x80ab3f, 0xeec943, 0x94344b][i + 2] ??
              0xffcc66,
            produce,
          );
        }
      }
    }

    return m.finish();
  }

  const wood = 0x623727;
  const beam = 0x905331;

  function windowPane(
    x: number,
    y: number,
    z: number,
    dx: number,
    dy: number,
    dz: number,
    warmth: number,
  ) {
    const start = m.colors.length / 3;
    m.panel(
      "lattice",
      [x - dx, y + dy, z - dz],
      [x - dx, y - dy, z - dz],
      [x + dx, y - dy, z + dz],
      [x + dx, y + dy, z + dz],
      paperTint,
    );
    panes.push({ start, count: m.colors.length / 3 - start, warmth });
  }

  m.add(0, 0.15, 0, width, 0.3, depth, 0x968978);
  maru(m, width, depth, 0.42, beam);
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

    // Leave more earthen wall around the small windows of a working cottage.
    for (const side of style === "choga" ? [1] : [-1, 1]) {
      const windowZ = (side * (d - 0.1)) / 2;
      m.add(s * w, 1.61, windowZ, 0.07, 1.09, 1.16, wood);
      windowPane(
        s * (w + 0.045),
        1.61,
        windowZ,
        0,
        0.455,
        -s * 0.5,
        side > 0 ? 0.6 : 0.28,
      );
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
      if (style === "shop" && s > 0) {
        m.add(center, 1.65, face, span - 0.08, 2.12, 0.12, 0x39241f);
        continue;
      }

      if (style === "choga" && s < 0 && i !== 1) {
        continue;
      }

      const tall = s > 0 && (i === 1 || (bays === 4 && i === 2));
      const h = tall ? height - 1.1 : 1.06;
      const y = height - 0.64 - h / 2;
      const opening = style === "choga" && !tall ? span * 0.72 : span;
      m.add(center, y, face, opening - 0.21, h + 0.18, 0.11, wood);
      windowPane(
        center,
        y,
        face + s * 0.065,
        (s * (opening - 0.36)) / 2,
        h / 2,
        0,
        tall ? 1 : 0.35 + (i % 2) * 0.17,
      );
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

  if (style === "shop") {
    clothCounter(m, width - 0.58, d, height);
    roof(m, style);

    return m.finish();
  }

  // Onggi and paper lanterns on the veranda.
  for (let j = 0; j < 2; j++) {
    const x = w - 0.47 - j * 0.51;
    const r = 0.56 - j * 0.14;
    m.add(x, 0.4 + r * 0.5, d - 0.31, r, 1.21 * r, r, 0x663c2e, jar);
    m.add(x, 0.4 + r, d - 0.31, r * 0.83, 0.092, r * 0.83, 0x3b2524, cylinder);
  }

  for (const s of style === "choga" ? [] : [-1, 1]) {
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

// Keep the floor, tea setting and railings solid while the roof fades.
export function pavilionDeck() {
  const m = new Architecture();
  const { width, depth } = houses.jeongja;
  const w = width / 2;
  const d = depth / 2;
  m.add(0, 0.23, 0, width, 0.46, depth, 0x99877a);
  maru(m, width, depth, deck, 0xa4623b);
  for (let i = 0; i < stairs.count; i++) {
    const { z, y: top } = pavilionStep(i);
    m.add(
      0,
      top / 2,
      z,
      stairs.width,
      top,
      stairs.tread,
      i % 2 ? 0xb7a997 : 0xcfc2ac,
    );
  }

  m.add(0, 1.15, -d + 0.19, width - 0.42, 0.14, 0.13, 0xc13a25);
  for (let i = -8; i <= 8; i++) {
    m.add(i * 0.28, 0.84, -d + 0.19, 0.072, 0.54, 0.072, 0x913826);
  }

  m.add(0, 0.78, tableZ, 1.2, 0.38, 0.74, 0x723523);
  m.add(0, 0.99, tableZ, 1.34, 0.09, 0.87, 0xc77d43);
  m.add(0, 1.18, tableZ - 0.03, 0.35, 0.34, 0.32, 0x81b5a6, jar);
  for (const s of [-1, 1]) {
    m.add(s * 1.21, 0.65, tableZ, 0.79, 0.12, 0.71, 0x297775);
    m.add(s * 0.4, 1.135, tableZ + 0.14, 0.18, 0.18, 0.18, 0xffedc4, cylinder);
    m.add(s * 1.72, 1.15, d - 0.19, 1.58, 0.14, 0.13, 0xc13a25);
    for (let i = 0; i < 6; i++) {
      m.add(s * (1 + i * 0.285), 0.84, d - 0.19, 0.072, 0.54, 0.072, 0x913826);
    }

    for (const end of [-1, 1]) {
      m.add(
        s * (w - 0.32),
        1.74,
        end * (d - 0.32),
        0.28,
        2.62,
        0.28,
        0xa33827,
        cylinder,
      );
      m.add(s * (w - 0.32), 2.67, end * (d - 0.32), 0.53, 0.21, 0.51, 0x18675d);
    }

    for (let i = -5; i <= 5; i++) {
      m.add(s * (w - 0.26), 0.88, i * 0.33, 0.081, 0.65, 0.081, 0x9b3425);
    }

    m.add(s * (w - 0.26), 1.24, 0, 0.16, 0.13, depth - 0.38, 0xb94428);
  }

  return m.finish();
}
