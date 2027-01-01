import * as T from "three";

// A repeating ink landscape behind the playable ridge. One small texture
// covers the valley at any height, without distant geometry or extra lights.
function valley(snow: boolean) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 288;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Missing panorama canvas");
  }
  const sky = ctx.createLinearGradient(0, 0, 0, 148);
  sky.addColorStop(0, "#87c3d3");
  sky.addColorStop(0.66, snow ? "#d5e6f1" : "#ffe3b7");
  sky.addColorStop(1, "#faf1d6");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1024, 288);
  ctx.fillStyle = "#fff8d9";
  ctx.beginPath();
  ctx.arc(219, 58, 19, 0, Math.PI * 2);
  ctx.fill();
  let seed = 831;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const [i, color] of [
    "#a6b6bb",
    "#7897a1",
    "#496f78",
    "#315457",
  ].entries()) {
    const base = 103 + i * 48;
    const fog = ctx.createLinearGradient(0, base - 20, 0, base + 52);
    fog.addColorStop(0, color);
    fog.addColorStop(1, "#dce5d8");
    ctx.fillStyle = fog;
    for (let x = 0; x < 1024; x++) {
      const angle = (x * Math.PI) / 512 + i * 4;
      const top =
        base +
        21 * Math.sin(angle * 7) +
        10 * Math.cos(angle * 17) +
        5 * Math.sin(angle * 29) +
        2 * Math.cos(angle * 57) -
        random() * (i + 1);
      ctx.fillRect(x, Math.floor(top), 1, 288);
      if (snow) {
        ctx.fillStyle = "#edf6ff";
        ctx.fillRect(
          x,
          Math.floor(top),
          1,
          Math.max(2, (base - top) * 0.54 + 4 * Math.sin(angle * 36)),
        );
        ctx.fillStyle = fog;
      }
    }
    ctx.fillStyle = "#fff7e45e";
    for (let j = 0; j < 38; j++) {
      const x = random() * 1024;
      const y = base + random() * 37;
      for (let k = 0; k < 4; k++) {
        ctx.fillRect(
          Math.floor(x + random() * 32),
          Math.floor(y + random() * 6),
          Math.floor(5 + random() * 76),
          1 + Math.floor(random() * 3),
        );
      }
    }
  }
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.wrapS = T.RepeatWrapping;
  texture.minFilter = T.NearestFilter;
  texture.magFilter = T.NearestFilter;
  texture.generateMipmaps = false;
  return texture;
}

export function panorama(camera: T.OrthographicCamera, tint: T.Color) {
  const material = new T.MeshBasicMaterial();
  material.color = tint;
  const view = new T.Mesh(new T.PlaneGeometry(2, 2), material);
  camera.add(view);
  let winter = false;
  return (height: number, yaw: number, snow: boolean) => {
    view.visible = height > 0;
    if (!view.visible) {
      return;
    }
    if (!material.map || snow !== winter) {
      material.map?.dispose();
      material.map = valley(snow);
      winter = snow;
    }
    const map = material.map;
    const half = (camera.top - camera.bottom) / 2;
    view.scale.set(camera.right, half, 1);
    view.position.set(0, 0, -43);
    map.repeat.x = Math.min(1, (camera.right / half) * 0.31);
    map.offset.x = -yaw / (2 * Math.PI);
  };
}
