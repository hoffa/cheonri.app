import { Model } from "./model.ts";
import { halfRun, bridgeStep, type Crossing } from "./crossings.ts";

// One mesh per crossing, culled with the nearby buildings.
export function bridgeGeometry(c: Crossing) {
  const m = new Model();
  const h = c.steps * c.rise;
  const rail = 0x963f29;
  const wood = 0x683824;
  const deck = c.span / 2;
  const width = c.width;
  m.add(0, h - 0.22, 0, c.span, 0.24, width, wood);
  const boards = Math.ceil(c.span / 0.4);
  const plank = c.span / boards;
  for (let j = 0; j < boards; j++) {
    m.add(
      (j + 0.5) * plank - deck,
      h - 0.05,
      0,
      plank - 0.012,
      0.1,
      width,
      j % 3 === 0 ? 0xc18755 : 0xd49b63,
    );
  }

  for (const side of [-1, 1]) {
    const z = (side * width) / 2;
    for (let i = 0; i < c.steps; i++) {
      const step = bridgeStep(c, i);
      const x = side * step.x;
      const y = step.y;
      m.add(x, y / 2, 0, c.tread, y, width, i % 2 === 0 ? 0xafa18c : 0xc7b8a2);
      for (const edge of [-1, 1]) {
        m.add(
          x,
          y / 2 + 0.12,
          (edge * width) / 2,
          c.tread,
          y + 0.24,
          0.26,
          0x8d8075,
        );
      }
    }

    for (const x of [-deck, 0, deck]) {
      m.add(x, h / 2, z, h * 0.31, h, 0.43, wood);
      m.add(x, 0.15, z, 0.84, 0.3, 0.84, 0x837974);
    }

    for (let j = 0; j <= 6; j++) {
      const x = deck * (j / 3 - 1);
      m.add(x, h + 0.42, z, 0.2, 1.07, 0.2, rail);
      m.add(x, h + 0.95, z, 0.29, 0.14, 0.29, 0x38444a);
      m.add(x, h + 1.06, z, 0.14, 0.1, 0.14, 0xca9e52);
    }

    for (const y of [0.28, 0.75]) {
      m.add(0, h + y, z, c.span, 0.11, 0.14, rail);
    }

    m.add(0, h - 0.14, z, c.span, 0.32, 0.19, 0x287368);
    for (const x of [-halfRun(c), halfRun(c)]) {
      m.add(x, 0.35, z, 0.43, 0.7, 0.43, 0x918577);
      m.add(x, 0.75, z, 0.52, 0.14, 0.52, 0xd7c6a7);
    }
  }

  return m.finish();
}
