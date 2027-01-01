import * as T from "three";

// A shared, soft footprint for actors. Each owner disposes its plane and
// material. The small radial mask lives for the lifetime of the renderer.
function contactMask() {
  const size = 32;
  const data = new Uint8Array(size * size * 4).fill(255);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const radius =
        Math.hypot(x + 0.5 - size / 2, y + 0.5 - size / 2) / (size / 2);
      data[4 * (y * size + x) + 3] = Math.round(
        255 * (1 - T.MathUtils.smoothstep(radius, 0.25, 1)),
      );
    }
  }

  const map = new T.DataTexture(data, size, size);
  map.magFilter = T.LinearFilter;
  map.minFilter = T.LinearFilter;
  map.needsUpdate = true;

  return map;
}

const mask = contactMask();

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
