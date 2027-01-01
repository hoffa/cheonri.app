import { cheeks, lips, tones, type Appearance } from "./appearance.ts";
import { paint } from "./paint.ts";

export function paintFace(look: Appearance, pixels: Uint8Array, width: number) {
  const dab = paint(pixels, width, tones[look.skin].color);
  const ink = 0x241d2b;
  for (const s of [-1, 1]) {
    const x = 0.375 * s;
    if (look.eyes === "happy") {
      for (const side of [-1, 1]) {
        dab(ink, x + side * 0.064, -0.04, 0.105, 0.036, -side * 0.5);
      }
    } else {
      if (look.eyes === "round") {
        dab(ink, x, -0.04, 0.112, 0.19);
      } else {
        dab(
          ink,
          x,
          -0.046,
          0.156,
          0.112,
          s * (look.eyes === "soft" ? -0.24 : 0.24),
        );
      }

      dab(0xfff3da, x - 0.026, 0.006, 0.027, 0.033);
    }
    if (look.brows === "straight") {
      dab(0x563335, x, 0.245, 0.159, 0.036);
    }
    if (look.brows === "arched") {
      for (const side of [-1, 1]) {
        dab(0x563335, x + side * 0.07, 0.245, 0.104, 0.031, -side * 0.31);
      }
    }

    const cheek = cheeks[look.cheeks];
    if (look.cheeks === "freckles") {
      for (const [dx, dy] of [
        [0.49, -0.26],
        [0.59, -0.22],
        [0.64, -0.3],
      ] as const) {
        dab(0x96523c, dx * s, dy, 0.021, 0.024);
      }
    } else if (look.cheeks === "beauty") {
      if (s === 1) {
        dab(0x553131, 0.535, -0.214, 0.028, 0.032);
      }
    } else if (cheek !== null) {
      const dot = look.cheeks === "yeonji";
      dab(cheek, 0.6 * s, -0.264, dot ? 0.096 : 0.15, dot ? 0.111 : 0.089);
    }
  }

  const tint = lips[look.lips];
  if (tint === null) {
    for (const s of [-1, 1]) {
      dab(0x8d4743, s * 0.043, -0.36, 0.069, 0.031, s * 0.24);
    }
  } else {
    dab(tint, 0, -0.38, 0.124, 0.062);
    for (const s of [-1, 1]) {
      dab(tint, s * 0.051, -0.339, 0.079, 0.044);
    }
  }
}
