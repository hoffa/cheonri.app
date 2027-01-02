import * as T from "three";
import { Model } from "./model.ts";

// One atlas for the whole street. White space is the neutral sample for
// unpainted parts. Leave gutters between patterns for distant mip levels.
const size = 256;
const patterns = {
  giwa: [8, 8, 168, 64],
  hip: [184, 8, 64, 64],
  thatch: [8, 88, 160, 64],
  strawHip: [184, 88, 64, 64],
  stone: [8, 168, 88, 28],
  lattice: [112, 168, 48, 32],
  cap: [8, 208, 80, 16],
  planks: [176, 168, 64, 48],
} as const;
type Pattern = keyof typeof patterns;
type Point = [number, number, number];

export function streetAtlas() {
  const data = new Uint8Array(size * size * 4).fill(255);

  function paint(name: Pattern, color: (x: number, y: number) => number) {
    const [left, top, width, height] = patterns[name];
    for (let y = -4; y < height + 4; y++) {
      for (let x = -4; x < width + 4; x++) {
        const rgb = color(
          T.MathUtils.clamp(x, 0, width - 1),
          T.MathUtils.clamp(y, 0, height - 1),
        );
        const i = ((top + y) * size + left + x) * 4;
        data[i] = rgb >> 16;
        data[i + 1] = (rgb >> 8) & 255;
        data[i + 2] = rgb & 255;
      }
    }
  }

  for (const part of ["giwa", "hip"] as const) {
    paint(part, (x, y) => {
      const u = x % (part === "hip" ? 4 : 6);
      if (u === 0) {
        return 0x536075;
      }
      if (u === 1) {
        return 0x222c40;
      }

      return y % 13 === 12 ? 0x39465b : 0x2c384b;
    });
  }

  for (const part of ["thatch", "strawHip"] as const) {
    paint(part, (x, y) => {
      if (x % (part === "thatch" ? 16 : 10) === 0 || y % 13 === 12) {
        return 0x9c622f;
      }

      return (x * 13 + Math.floor(y / 7)) % 5 < 2 ? 0xd79845 : 0xe4ad56;
    });
  }

  paint("stone", (x, y) => {
    const row = Math.floor(y / 7);
    const u = x + (row % 2) * 9;
    if (y % 7 === 0 || u % 18 === 0) {
      return 0x756556;
    }
    if (y % 7 === 1) {
      return 0xe0c3a4;
    }

    return (Math.floor(u / 18) + row) % 3 ? 0xaa9581 : 0xc5aa90;
  });
  paint("lattice", (x, y) =>
    x % 8 === 0 || y % 8 === 0 || x === 23 || x === 47 || y === 31
      ? 0x683c26
      : 0xffffff,
  );
  paint("cap", (x) => (x % 5 < 2 ? 0x303243 : 0x505363));
  paint("planks", (x, y) => {
    if (x % 8 === 0 || y % 20 === 4) {
      return 0x492921;
    }

    return x % 8 === 1 ? 0xaa6743 : 0x81432c;
  });
  const texture = new T.DataTexture(data, size, size);
  texture.colorSpace = T.SRGBColorSpace;
  texture.generateMipmaps = true;
  texture.minFilter = T.LinearMipmapLinearFilter;
  texture.magFilter = T.NearestFilter;

  texture.needsUpdate = true;

  return texture;
}

export class Architecture extends Model {
  private readonly uv: number[] = [];
  private fill() {
    while (this.uv.length < (this.vertices.length / 3) * 2) {
      this.uv.push(0.5, 0.94);
    }
  }

  // Corners run from upper left down, across and back up, facing the viewer.
  panel(
    name: Pattern,
    a: Point,
    b: Point,
    c: Point,
    d: Point,
    tint = 0xffffff,
    region = {
      left: 0,
      right: 1,
      top: 0,
      bottom: 1,
      upperSpan: 1,
      lowerSpan: 1,
    },
  ) {
    this.fill();
    const [x, y, w, h] = patterns[name];
    const color = new T.Color(tint);
    const vertex = (p: Point, u: number, v: number) => {
      this.vertices.push(...p);
      this.colors.push(color.r, color.g, color.b);
      this.uv.push((x + u * w) / size, (y + v * h) / size);
    };

    const { left, right, top, bottom, upperSpan, lowerSpan } = region;
    const u = (value: number, span: number) => 0.5 + (value - 0.5) * span;
    vertex(a, u(left, upperSpan), top);
    vertex(b, u(left, lowerSpan), bottom);
    vertex(c, u(right, lowerSpan), bottom);
    vertex(a, u(left, upperSpan), top);
    vertex(c, u(right, lowerSpan), bottom);
    vertex(d, u(right, upperSpan), top);
  }

  override finish() {
    this.fill();
    const geometry = super.finish();
    geometry.setAttribute("uv", new T.Float32BufferAttribute(this.uv, 2));

    return geometry;
  }
}
