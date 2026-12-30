import { courtyard } from "./courtyard";
import { walker } from "./character";
import * as T from "three";
import type { createWalker } from "./walk";

// A repeating patch of grass gives a sense of speed without a map or obstacles.
function field() {
  const tile = document.createElement("canvas");
  tile.height = 256;
  tile.width = 256;
  const ctx = tile.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas 2D is unavailable");
  }
  let seed = 147;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  ctx.fillStyle = "#9cb46b";
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) {
    const x = Math.floor(random() * 256);
    const y = Math.floor(random() * 256);
    ctx.fillStyle =
      ["#98b066", "#a4b96c", "#b4c978", "#87a35f"][i % 4] ?? "#9cb46b";
    ctx.fillRect(x, y, i < 250 ? 9 : 2, i < 250 ? 5 : 1);
    if (i % 32 === 0) {
      ctx.fillStyle = "#789652";
      ctx.fillRect(x, y, 4, 1);
      ctx.fillRect(x + 1, y - 2, 1, 2);
      ctx.fillRect(x + 3, y - 1, 1, 1);
      ctx.fillStyle = i % 128 ? "#c3d67c" : "#fff2bf";
      ctx.fillRect(x + 1, y - 3, 2, 2);
    }
  }
  // Small stationary flower patches make turns legible in the open field.
  for (const [cx, cy, color] of [
    [66, 59, "#fff6d7"],
    [202, 117, "#ffb097"],
    [114, 197, "#ffdb66"],
  ] as const) {
    for (let i = 0; i < 15; i++) {
      const x = cx + Math.round(random() * 19);
      const y = cy + Math.round(random() * 13);
      ctx.fillStyle = "#65874a";
      ctx.fillRect(x - 1, y, 4, 3);
      ctx.fillStyle = color;
      ctx.fillRect(x, y - 1, 3, 2);
      ctx.fillRect(x + 1, y - 2, 1, 4);
    }
  }
  const grass = new T.CanvasTexture(tile);
  grass.colorSpace = T.SRGBColorSpace;
  grass.minFilter = T.NearestFilter;
  grass.magFilter = T.NearestFilter;
  grass.wrapT = T.RepeatWrapping;
  grass.wrapS = T.RepeatWrapping;
  grass.repeat.set(6, 6);
  const plane = new T.Mesh(
    new T.PlaneGeometry(96, 96),
    new T.MeshBasicMaterial({ map: grass }),
  );
  plane.rotation.x = -Math.PI / 2;
  return plane;
}

export function walkingScene(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({ canvas });
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 60);
  let lastYaw: number | undefined;
  const sun = new T.DirectionalLight(0xffebca, 2.15);
  sun.position.set(-5, 8, 3);
  const ground = field();
  const yard = courtyard();
  scene.add(yard.group);
  const { body, feet } = walker();
  const shadow = new T.Mesh(
    new T.CircleGeometry(0.54, 20),
    new T.MeshBasicMaterial({ color: 0x74894f }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(0.11, 0.01, -0.06);
  scene.add(
    sun,
    new T.HemisphereLight(0xfff6e8, 0xffcec2, 1.55),
    ground,
    body,
    shadow,
  );

  function resize() {
    const aspect = innerWidth / innerHeight;
    const halfHeight = Math.max(6.6, 4.2 / aspect);
    camera.top = halfHeight;
    camera.bottom = -halfHeight;
    camera.right = halfHeight * aspect;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
    const height = Math.min(innerHeight, Math.round(halfHeight * 36));
    renderer.setSize(Math.round(height * aspect), height, false);
  }
  window.addEventListener("resize", resize);
  resize();
  function draw(
    player: ReturnType<typeof createWalker>,
    moving: boolean,
    yaw: number,
    time: number,
  ) {
    if (yaw !== lastYaw) {
      // Leave space above the walker for the rooflines.
      camera.position.set(14 * Math.sin(yaw), 12.75, 14 * Math.cos(yaw));
      camera.lookAt(0, 1.6, 0);
      lastYaw = yaw;
    }
    // Scroll the ground under the camera so a long walk never reaches an edge.
    ground.position.set(-player.x % 16, 0, -player.z % 16);
    yard.place(player, camera);
    body.rotation.y = player.facing;
    const step = moving ? Math.sin(player.distance * 4.5) : 0;
    feet.forEach((foot, i) => {
      foot.position.z = 0.065 + (i === 0 ? 0.22 : -0.22) * step;
    });
    body.position.y = Math.abs(step) * 0.06;
    body.scale.y = moving ? 1 : 1 + Math.sin(time * 2.2) * 0.013;
    renderer.render(scene, camera);
  }
  return { draw, updateAmbient: yard.updateAmbient };
}
