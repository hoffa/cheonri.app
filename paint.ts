import * as T from "three";

// A front projection onto the unit sphere. The rear samples the plain
// outer edge. The seam runs along the silhouette, away from the paint.
export function portraitSurface(width: number, height: number, offset = 0) {
  const geometry = new T.SphereGeometry(1, 20, 14);
  const uv = geometry.getAttribute("uv");
  const position = geometry.getAttribute("position");
  for (let i = 0; i < uv.count; i++) {
    const u = uv.getX(i) > 0.5 ? 1 : (position.getX(i) + 1) / 2;
    const v = (position.getY(i) + 1) / 2;
    uv.setXY(
      i,
      (0.5 + u * (width - 1)) / width,
      (offset + 0.5 + v * (height - offset - 1)) / height,
    );
  }

  geometry.setAttribute(
    "color",
    new T.Float32BufferAttribute(new Float32Array(uv.count * 3).fill(1), 3),
  );

  return geometry;
}

// Coordinates are relative to the centre. Each axis spans -1 to 1.
// Visit just the bounds of each brush stroke once at construction.
export function paint(pixels: Uint8Array, width: number, background: number) {
  const height = pixels.length / 4 / width;

  function put(i: number, c: number) {
    pixels[i] = c >> 16;
    pixels[i + 1] = c >> 8;
    pixels[i + 2] = c;
    pixels[i + 3] = 255;
  }

  for (let i = 0; i < pixels.length; i += 4) {
    put(i, background);
  }

  return (
    color: number,
    x: number,
    y: number,
    rx: number,
    ry: number,
    tilt = 0,
  ) => {
    const a = Math.cos(tilt);
    const b = Math.sin(tilt);
    const r = Math.max(rx, ry);
    const w = (width - 1) / 2;
    const h = (height - 1) / 2;
    for (
      let j = Math.max(0, Math.ceil((1 + y - r) * h));
      j <= Math.min(height - 1, (1 + y + r) * h);
      j++
    ) {
      for (
        let i = Math.max(0, Math.ceil((1 + x - r) * w));
        i <= Math.min(width - 1, (1 + x + r) * w);
        i++
      ) {
        const dx = i / w - 1 - x;
        const dy = j / h - 1 - y;
        // Keep the profile seam and rear sample free of pigment.
        if ((dx + x) ** 2 + (dy + y) ** 2 > 0.94 ** 2) {
          continue;
        }
        if (
          ((a * dx + b * dy) / rx) ** 2 + ((a * dy - b * dx) / ry) ** 2 <=
          1
        ) {
          put((j * width + i) * 4, color);
        }
      }
    }
  };
}
