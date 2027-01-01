import * as T from "three";

// Bake a few ink tones once. Reserve the outside texels for clamping
// when the ground mesh extends beyond the footprint.
export function radialMask(bands: readonly number[]) {
  const size = 64;
  const data = new Uint8Array(size * size * 4).fill(255);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const radius =
        Math.hypot(x + 0.5 - size / 2, y + 0.5 - size / 2) / (size / 2);
      const index = Math.floor((radius * bands.length) / 0.96);
      data[4 * (y * size + x) + 3] = bands[index] ?? 0;
    }
  }

  const map = new T.DataTexture(data, size, size);

  map.needsUpdate = true;

  return map;
}

const mask = radialMask([255, 225, 128, 48]);

export function contactShadow(radius: number, opacity: number) {
  const shadow = new T.Mesh(
    new T.PlaneGeometry(2 * radius, 2 * radius),
    new T.MeshBasicMaterial({
      color: 0x37324c,
      map: mask,
      transparent: true,
      opacity,
      depthWrite: false,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;

  return shadow;
}
