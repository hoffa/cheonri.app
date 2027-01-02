import { fireStrip, firePixel } from "./hearth.ts";
import * as T from "three";
import { Model, cube } from "./model.ts";

// One atlas for the whole street. White space is the neutral sample for
// unpainted parts. Leave gutters between patterns for distant mip levels.
export const atlasSize = 256;
const patterns = {
  giwa: [8, 8, 168, 64],
  hip: [184, 8, 64, 64],
  thatch: [8, 88, 160, 64],
  strawHip: [184, 88, 64, 64],
  stone: [8, 168, 88, 28],
  lattice: [112, 168, 48, 32],
  cap: [8, 208, 80, 16],
  granite: [8, 232, 30, 18],
  maru: [112, 208, 48, 40],
  fire: fireStrip,
  planks: [176, 168, 64, 48],
} as const;
type Pattern = keyof typeof patterns;
type Point = [number, number, number];

export function streetAtlas() {
  const data = new Uint8Array(atlasSize * atlasSize * 4).fill(255);

  function paint(name: Pattern, color: (x: number, y: number) => number) {
    const [left, top, width, height] = patterns[name];
    for (let y = -4; y < height + 4; y++) {
      for (let x = -4; x < width + 4; x++) {
        const rgb = color(
          T.MathUtils.clamp(x, 0, width - 1),
          T.MathUtils.clamp(y, 0, height - 1),
        );
        const i = ((top + y) * atlasSize + left + x) * 4;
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

  // Light quartz, dark grains and a weathered seam under overhangs.
  paint("granite", (x, y) => {
    const speck = (x * 37 + y * 17 + x * y * 13 + y * y * 5) % 53;
    if (y === 0) {
      return speck < 14 ? 0x998e80 : 0xb2aa9e;
    }
    if (y === 1 && speck < 29) {
      return 0xc9c3b5;
    }
    if (speck < 4) {
      return 0xb2afaa;
    }
    if (speck < 10) {
      return 0xfffdf4;
    }

    const patch = (Math.floor(x / 3) * 17 + Math.floor(y / 2) * 13) % 19;
    if (patch < 3) {
      return 0xcac9be;
    }
    if (patch > 15) {
      return 0xede7da;
    }

    return 0xe1e0db;
  });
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
  // Two runs of short boards between long joists (우물마루).
  paint("maru", (x, y) => {
    const u = x % 24;
    const v = (y - 4) % 6;
    const board = Math.floor((y - 4) / 6) + Math.floor(x / 24) * 7;
    if (y === 0 || u === 0 || u === 4) {
      return 0x794329;
    }
    if (y < 4) {
      return y === 1 ? 0xc28250 : 0x995832;
    }
    if (u < 4) {
      return u === 1 ? 0xc28855 : 0x94522e;
    }
    if (v === 0) {
      return 0x915032;
    }
    if (v === 1) {
      return 0xc6804f;
    }

    const grain = (board * 11 + y * 7 + x) % 31;
    if (grain < 6) {
      return 0xa25b34;
    }

    return [0xb66e41, 0xae663b, 0xba7747, 0xb16c3f][board % 4] ?? 0xb66e41;
  });
  paint("fire", firePixel);
  const texture = new T.DataTexture(data, atlasSize, atlasSize);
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
      this.uv.push(0.19, 0.94);
    }
  }

  // Keep the local UVs of a box or carved shape, remapped into the atlas.
  patterned(
    name: Pattern,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    tint: number,
    shape = cube,
  ) {
    this.fill();
    const [left, top, width, height] = patterns[name];
    const uv = shape.getAttribute("uv");
    this.add(x, y, z, w, h, d, tint, shape);
    for (let i = 0; i < uv.count; i++) {
      this.uv.push(
        (left + uv.getX(i) * width) / atlasSize,
        (top + (1 - uv.getY(i)) * height) / atlasSize,
      );
    }
  }

  // Solid faces can share the same mesh as textured panels.
  quad(a: Point, b: Point, c: Point, d: Point, tint: number) {
    this.vertices.push(...a, ...b, ...c, ...a, ...c, ...d);
    const color = new T.Color(tint);
    for (let i = 0; i < 6; i++) {
      this.colors.push(color.r, color.g, color.b);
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
      this.uv.push((x + u * w) / atlasSize, (y + v * h) / atlasSize);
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
