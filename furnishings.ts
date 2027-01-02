import { fireOffset, fireStrip } from "./hearth.ts";
import { gate, notices, fence, persimmons, grain } from "./street.ts";
import { Architecture, atlasSize } from "./architecture.ts";
import * as T from "three";
import { Model } from "./model.ts";
import type { furnishings, Fixture } from "./layout.ts";

// One local building block per fixture. Bake nearby placements into one draw.
class Fixtures extends Architecture {
  readonly flames: number[] = [];
}
type Builder = (model: Fixtures, x: number, z: number) => void;
const jarBody = new T.LatheGeometry(
  [
    [0, 0],
    [0.245, 0],
    [0.35, 0.38],
    [0.34, 0.53],
    [0.235, 0.69],
    [0.235, 0.76],
    [0, 0.76],
  ].map(([x, y]) => new T.Vector2(x, y)),
  10,
).toNonIndexed();
const lid = new T.CylinderGeometry(0.36, 0.5, 1, 10).toNonIndexed();

function onggi(m: Model, x: number, z: number, size: number, color: number) {
  m.add(x, 0.2, z, size, size, size, color, jarBody);
  m.add(
    x,
    0.2 + 0.77 * size,
    z,
    0.61 * size,
    0.105 * size,
    0.61 * size,
    0x422631,
    lid,
  );
  m.add(
    x,
    0.2 + 0.83 * size,
    z,
    0.37 * size,
    0.046 * size,
    0.37 * size,
    0x794737,
    lid,
  );
}

const disc = new T.CylinderGeometry(0.5, 0.5, 1, 16).toNonIndexed();
const target = disc.clone().rotateX(Math.PI / 2);
const pestle = new T.CylinderGeometry(0.085, 0.066, 1.12, 7)
  .rotateZ(-0.34)
  .toNonIndexed();
const builders: Record<Fixture, Builder> = {
  mortar(m, x, z) {
    m.add(x, 0.21, z, 0.72, 0.42, 0.72, 0x754129, lid);
    m.add(x, 0.54, z, 0.84, 0.32, 0.84, 0x995431, disc);
    m.add(x, 0.71, z, 0.84, 0.06, 0.84, 0xd89956, disc);
    m.add(x, 0.745, z, 0.61, 0.02, 0.61, 0x42251e, disc);
    m.add(x + 0.13, 1.16, z, 1, 1, 1, 0xc68645, pestle);
  },
  gate,
  notices,
  fence,
  persimmons,
  grain,
  archery(m, x, z) {
    for (const side of [-1, 1]) {
      m.add(x + side * 0.43, 0.51, z, 0.12, 1.02, 0.16, 0x744431);
      m.add(x + side * 0.43, 0.07, z, 0.16, 0.14, 0.68, 0x553528);
    }

    for (const [i, color] of [
      0x805037, 0xffedbc, 0x325476, 0xcf4831, 0xf9c14f,
    ].entries()) {
      const size = 1.3 - i * 0.28;
      m.add(x, 1.14, z + i * 0.075, size, size, 0.12, color, target);
    }
  },

  pottery(m, x, z) {
    m.add(x, 0.24, z, 0.6, 0.48, 0.6, 0x733c29, disc);
    m.add(x, 0.46, z, 1.3, 0.14, 1.3, 0xc48955, disc);
    m.add(x, 0.53, z, 1, 1, 1, 0xd86b42, jarBody);
    m.add(x, 1.29, z, 0.4, 0.02, 0.4, 0x733c29, disc);
  },

  sewing(m, x, z) {
    builders.stand(m, x, z);
    m.add(x, 0.66, z, 0.8, 0.05, 0.84, 0x364c71);
    m.add(x, 0.44, z + 0.43, 0.8, 0.44, 0.06, 0x364c71);
    for (let i = 0; i < 5; i++) {
      m.add(
        x + 0.15 * Math.sin(i * 1.257),
        0.44 + 0.15 * Math.cos(i * 1.257),
        z + 0.47,
        0.14,
        0.14,
        0.03,
        0xffaa93,
      );
    }

    m.add(x, 0.44, z + 0.47, 0.12, 0.12, 0.03, 0xffdc85);
    for (const [i, color] of [0xe4866b, 0xf9c86d, 0x558674].entries()) {
      m.add(x - 0.52, 0.79, z - 0.27 + i * 0.26, 0.18, 0.29, 0.18, color, disc);
    }
  },

  stand(m, x, z) {
    for (const side of [-1, 1]) {
      for (const end of [-1, 1]) {
        m.add(x + side * 0.56, 0.29, z + end * 0.3, 0.11, 0.58, 0.11, 0x733021);
      }
    }

    m.add(x, 0.49, z, 1.29, 0.14, 0.68, 0x692e20);
    m.add(x, 0.59, z, 1.45, 0.1, 0.86, 0xb9522e);
  },

  kiln(m, x, z) {
    // Earthen fire chamber, stoke hole, stacked billets and a low kick wheel.
    const cx = x - 0.53;
    m.add(cx, 0.13, z, 2.36, 0.26, 2.12, 0x796056);
    m.add(cx, 0.69, z, 2.08, 1.02, 2.02, 0xb2623c);
    m.add(cx, 1.3, z, 2.04, 0.58, 2.02, 0xce8052, lid);
    m.add(cx, 1.63, z, 1.44, 0.15, 1.42, 0xad5837, lid);
    m.add(cx, 1.94, z - 0.48, 0.52, 1.02, 0.5, 0x8e4a39);
    m.add(cx, 2.42, z - 0.48, 0.62, 0.17, 0.59, 0x533741);
    for (const side of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        m.add(
          cx + side * 0.54,
          0.33 + i * 0.23,
          z + 1.025,
          0.23,
          0.21,
          0.14,
          i % 2 ? 0x81432f : 0x995035,
        );
      }
    }

    m.add(cx, 1.13, z + 1.03, 1.08, 0.19, 0.14, 0x593531);
    const face = z + 1.05;
    m.flames.push(m.vertices.length / 3);
    m.panel(
      "fire",
      [cx - 0.43, 1.04, face],
      [cx - 0.43, 0.23, face],
      [cx + 0.43, 0.23, face],
      [cx + 0.43, 1.04, face],
      0xffffff,
      {
        left: 0,
        right: fireStrip[3] / fireStrip[2],
        top: 0,
        bottom: 1,
        upperSpan: 1,
        lowerSpan: 1,
      },
    );

    for (let i = 0; i < 4; i++) {
      m.add(
        x + 1.16,
        0.11 + i * 0.21,
        z - 0.63,
        1.01 - i * 0.1,
        0.18,
        0.59,
        i % 2 ? 0x874024 : 0xab6232,
      );
    }

    m.add(x + 1.2, 0.17, z + 0.52, 1.03, 0.18, 1.03, 0x6a371e, lid);
    m.add(x + 1.2, 0.4, z + 0.52, 0.2, 0.41, 0.2, 0x553221);
  },

  lantern(m, x, z) {
    m.add(x, 0.92, z, 0.13, 1.84, 0.14, 0x683927);
    m.add(x, 0.2, z, 0.38, 0.4, 0.38, 0x867668);
    m.add(x, 1.59, z, 0.4, 0.59, 0.4, 0xffca6b);
    for (const s of [-1, 1]) {
      m.add(x, 1.59 + s * 0.29, z, 0.48, 0.09, 0.48, 0x9b3529);
      m.add(x + s * 0.195, 1.59, z, 0.04, 0.56, 0.417, 0x873929);
    }

    m.add(x, 1.995, z, 0.74, 0.21, 0.74, 0x343749, lid);
  },

  well(m, x, z) {
    m.add(x, 0.45, z, 1.6, 0.12, 1.6, 0x255659, lid);
    for (let j = 0; j < 3; j++) {
      for (let i = 0; i < 12; i++) {
        const a = ((i + 0.5 * j) * Math.PI) / 6;
        m.add(
          x + 0.81 * Math.cos(a),
          0.135 + j * 0.27,
          z + 0.81 * Math.sin(a),
          0.446,
          0.262,
          0.419,
          (i + j) % 3 ? 0x8e8573 : 0xb6aa8c,
        );
      }
    }

    for (const side of [-1, 1]) {
      m.add(x + side * 0.88, 1.37, z, 0.14, 1.56, 0.15, 0x64422b);
    }

    m.add(x, 2.03, z, 2.14, 0.13, 0.15, 0x87522d);
    m.add(x, 1.63, z, 0.04, 0.78, 0.04, 0xd6ac72);
    m.add(x, 1.16, z, 0.45, 0.42, 0.45, 0xb67943, lid);
  },

  jangdokdae(m, x, z) {
    m.add(x, 0.1, z, 2.66, 0.2, 1.6, 0x94867a);
    onggi(m, x - 0.78, z - 0.27, 1.12, 0x703729);
    onggi(m, x + 0.1, z - 0.25, 1.3, 0x532c28);
    onggi(m, x + 0.92, z - 0.27, 0.83, 0x8c4931);
    onggi(m, x - 0.42, z + 0.43, 0.7, 0x894634);
    onggi(m, x + 0.55, z + 0.39, 0.78, 0x5e3228);
  },

  pyeongsang(m, x, z) {
    for (const side of [-1, 1]) {
      for (const end of [-1, 1]) {
        m.add(
          x + side * 1.07,
          0.24,
          z + end * 0.57,
          0.18,
          0.48,
          0.18,
          0x633720,
        );
      }

      m.add(x, 0.39, z + side * 0.63, 2.53, 0.15, 0.14, 0x845037);
    }

    for (let i = -5; i <= 5; i++) {
      m.add(
        x + i * 0.235,
        0.51,
        z,
        0.224,
        0.105,
        1.55,
        i % 2 ? 0xb57547 : 0xc98752,
      );
    }

    // Tray, two cups and a squat kettle.
    m.add(x + 0.65, 0.59, z, 0.78, 0.06, 0.57, 0x572d23);
    for (const side of [-1, 1]) {
      m.add(
        x + 0.63 + 0.21 * side,
        0.7,
        z + 0.13,
        0.17,
        0.16,
        0.17,
        0xffedcf,
        lid,
      );
    }

    m.add(x + 0.65, 0.76, z - 0.12, 0.32, 0.28, 0.32, 0x77a89a, lid);
    m.add(x + 0.65, 0.93, z - 0.12, 0.18, 0.07, 0.18, 0x32605a, lid);
  },

  wall(m, x, z) {
    m.add(x, 0.52, z, 3.2, 1.04, 0.38, 0x756556);
    for (const side of [-1, 1]) {
      const a = x - 1.6 * side;
      const b = x + 1.6 * side;
      const face = z + 0.2 * side;
      m.panel(
        "stone",
        [a, 1.04, face],
        [a, 0, face],
        [b, 0, face],
        [b, 1.04, face],
      );
    }

    m.add(x, 1.11, z, 3.2, 0.16, 0.62, 0x303243);
    m.panel(
      "cap",
      [x - 1.6, 1.2, z - 0.31],
      [x - 1.6, 1.2, z + 0.31],
      [x + 1.6, 1.2, z + 0.31],
      [x + 1.6, 1.2, z - 0.31],
    );
  },
};
export function fixtureBatch(placements: typeof furnishings) {
  const model = new Fixtures();
  for (const { kind, x, z } of placements) {
    builders[kind](model, x, z);
  }

  const geometry = model.finish();
  const { flames } = model;

  return {
    geometry,
    animate: flames.length ? animateFlames(geometry, flames) : undefined,
  };
}

// Slide six UVs along the prepainted strip. No texture uploads or extra draws.
function animateFlames(geometry: T.BufferGeometry, flames: number[]) {
  const uv = geometry.getAttribute("uv");
  if (!(uv instanceof T.BufferAttribute)) {
    throw new Error("Fixture UVs must use a dedicated buffer");
  }

  let previous = 0;

  return (seconds: number) => {
    const offset = fireOffset(seconds);
    if (offset === previous) {
      return;
    }

    const delta = (offset - previous) / atlasSize;
    previous = offset;
    uv.clearUpdateRanges();
    for (const start of flames) {
      for (let i = start; i < start + 6; i++) {
        uv.setX(i, uv.getX(i) + delta);
      }

      uv.addUpdateRange(start * 2, 12);
    }

    uv.needsUpdate = true;
  };
}

export function wheelTop() {
  const m = new Model();
  m.add(0, 0, 0, 0.96, 0.14, 0.96, 0xcf8848, lid);
  m.add(0, 0.08, 0, 0.64, 0.58, 0.64, 0xb46847, jarBody);
  m.add(0.33, 0.07, 0, 0.13, 0.016, 0.05, 0x764025);

  return m.finish();
}
