import * as T from "three";
import { Model } from "./model.ts";
import { furnishings, type Fixture } from "./layout.ts";

// One local building block per fixture. Bake all placements into one draw.
type Builder = (model: Model, x: number, z: number) => void;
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
const builders: Record<Fixture, Builder> = {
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
    for (let row = 0; row < 4; row++) {
      const count = row % 2 ? 6 : 5;
      const w = 3.2 / count;
      for (let i = 0; i < count; i++) {
        m.add(
          x - 1.6 + w * (i + 0.5),
          0.13 + row * 0.26,
          z,
          w - 0.023,
          0.237,
          0.41,
          (i + row) % 3 ? 0xaa9581 : 0xd2b99a,
        );
      }
    }
    m.add(x, 1.09, z, 3.2, 0.126, 0.62, 0x303243);
    for (let i = 0; i < 16; i++) {
      m.add(x - 1.5 + i * 0.2, 1.17, z, 0.145, 0.11, 0.65, 0x484751);
    }
  },
};
export function fixtureGeometry() {
  const model = new Model();
  for (const { kind, x, z } of furnishings) {
    builders[kind](model, x, z);
  }
  return model.finish();
}
