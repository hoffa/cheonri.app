import * as T from "three";
import type { Model } from "./model.ts";

// Tapered granite blades, each with a fractured shoulder and a snow line.
// Reuse one template and bake its faces into the surrounding terrain batch.
const shaft = new T.CylinderGeometry(0.31, 0.62, 1, 5, 1, true).toNonIndexed();
const cap = new T.CylinderGeometry(0, 0.32, 1, 5, 1, true).toNonIndexed();

export function granite(
  m: Model,
  x: number,
  y: number,
  z: number,
  scale: number,
  snow: boolean,
) {
  for (let i = -1; i <= 1; i++) {
    const at = x + i * scale * 0.32;
    const high = y + scale * (0.77 - 0.23 * Math.abs(i) + 0.13 * Math.sin(at));
    const width = scale * (i === 0 ? 0.78 : 0.55);
    const depth = z + i * scale * 0.12;
    const length = high - y + 22;
    const hue = i === 0 ? 0x827e7a : 0x646973;
    m.add(at, high - length / 2, depth, width, length, width, hue, shaft);
    m.add(
      at,
      high + scale * 0.105,
      depth,
      width,
      scale * 0.21,
      width,
      snow ? 0xe8f4ff : 0xa79e8c,
      cap,
    );
    for (let j = 0; j < 2; j++) {
      const ledge = high - scale * (0.18 + j * 0.3);
      m.add(
        at + width * 0.09,
        ledge,
        depth + width * 0.26,
        width * 0.78,
        scale * 0.36,
        width * 0.59,
        hue,
        shaft,
      );
      m.add(
        at + width * 0.09,
        ledge + scale * 0.22,
        depth + width * 0.26,
        width * 0.78,
        scale * 0.083,
        width * 0.59,
        snow ? 0xf6fbff : 0x908778,
        cap,
      );
    }
  }
}
