import { trailhead } from "./mountain.ts";
import { panorama } from "./panorama.ts";
import { elevation } from "./crossings.ts";
import { meals } from "./meals";
import { lanterns, lamplight } from "./lanterns";
import { daylight } from "./daylight";
import { displayBowl } from "./bowl";
import { animateWalker, residents } from "./residents";
import type { Life } from "./simulation/life";
import { scenery, type Season } from "./seasons";
import { petModel } from "./pet";
import type { companionTrail } from "./companion";
import { courtyard } from "./courtyard";
import type { PreviewMode, Appearance } from "./appearance";
import { walker } from "./character";
import * as T from "three";
import type { createWalker } from "./walk";

// A repeating patch of grass gives a sense of speed without a map or obstacles.
function field(season: Season) {
  const palette = scenery[season];
  const tile = document.createElement("canvas");
  tile.height = 256;
  tile.width = 256;
  const ctx = tile.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas 2D is unavailable");
  }
  let seed = 147;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  ctx.fillStyle = palette.grass;
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) {
    const x = Math.floor(random() * 256);
    const y = Math.floor(random() * 256);
    ctx.fillStyle = palette.flecks[i % 4] ?? palette.grass;
    ctx.fillRect(x, y, i < 250 ? 9 : 2, i < 250 ? 5 : 1);
    if (season !== "winter" && i % 32 === 0) {
      ctx.fillStyle = "#789652";
      ctx.fillRect(x, y, 4, 1);
      ctx.fillRect(x + 1, y - 2, 1, 2);
      ctx.fillRect(x + 3, y - 1, 1, 1);
      ctx.fillStyle = i % 128 ? "#c3d67c" : "#fff2bf";
      ctx.fillRect(x + 1, y - 3, 2, 2);
    }
  }
  // Small stationary flower patches make turns legible in the open field.
  if (season === "spring" || season === "summer") {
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
  }
  const grass = new T.CanvasTexture(tile);
  grass.colorSpace = T.SRGBColorSpace;
  grass.minFilter = T.NearestFilter;
  grass.magFilter = T.NearestFilter;
  grass.wrapT = T.RepeatWrapping;
  grass.wrapS = T.RepeatWrapping;
  grass.repeat.set(6, 6);
  return grass;
}
function groundPlane() {
  const plane = new T.Mesh(
    new T.PlaneGeometry(96, 96),
    new T.MeshBasicMaterial({ map: field("spring") }),
  );
  plane.rotation.x = -Math.PI / 2;
  return plane;
}

export const resolutions = ["classic", "fine", "native"] as const;
type Resolution = (typeof resolutions)[number];
export function walkingScene(
  canvas: HTMLCanvasElement,
  look: Appearance,
  life: Life,
) {
  let resolution: Resolution = "fine";
  const renderer = new T.WebGLRenderer({ canvas, alpha: true });
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 60);
  let carrying = false;
  const lights = lanterns(scene, camera);
  let lastYaw: number | undefined;
  const sun = new T.DirectionalLight(0xffebca, 2.15);
  sun.position.set(-5, 8, 3);
  const ground = groundPlane();
  const view = panorama(camera, ground.material.color);
  scene.add(camera);
  const yard = courtyard();
  let pet = petModel(look.pet);
  yard.group.add(pet.mesh);
  scene.add(yard.group);
  let model = walker(look);
  const shadow = new T.Mesh(
    new T.CircleGeometry(0.54, 20),
    new T.MeshBasicMaterial({
      color: 0x413047,
      transparent: true,
      opacity: 0.27,
      depthWrite: false,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(0.11, 0.01, -0.06);
  const sky = new T.HemisphereLight(0xfff6e8, 0xffcec2, 1.55);
  const illuminate = daylight(
    sun,
    sky,
    ground.material.color,
    yard.pathTint,
    shadow.material.color,
  );
  const showMeals = meals(yard.group, life);
  const showBowl = displayBowl(yard.group);
  scene.add(sun, sky, ground, model.body, shadow);

  const drawResidents = residents(yard.group, life, shadow);
  // The fitting room borrows the game canvas while the simulation is paused.
  const studio = new T.Scene();
  studio.add(sun.clone(), new T.HemisphereLight(0xfff6e8, 0xffcec2, 1.9));
  const portrait = new T.OrthographicCamera(-1.6, 1.6, 1.68, -1.52, 0.1, 20);
  portrait.position.set(0, 3.55, 8);
  portrait.lookAt(0, 1.14, 0);
  const closeCamera = portrait.clone();
  closeCamera.position.y += 0.53;
  closeCamera.zoom = 1.94;
  closeCamera.updateProjectionMatrix();
  const petCamera = portrait.clone();
  petCamera.position.y -= 0.71;
  petCamera.zoom = 2.32;
  petCamera.updateProjectionMatrix();
  function choosePet(id: Appearance["pet"]) {
    if (id !== pet.id) {
      pet.dispose();
      pet = petModel(id);
    }
  }
  let wearing = look;
  function dress(next: Appearance) {
    if (wearing === next) {
      return;
    }
    wearing = next;
    model.body.removeFromParent();
    model.dispose();
    model = walker(next);
  }
  function preview(next: Appearance, angle: number, mode: PreviewMode) {
    const size = { classic: 180, fine: 240, native: 420 }[resolution];
    if (canvas.width !== size || canvas.height !== size) {
      renderer.setSize(size, size, false);
    }
    if (mode === "pet") {
      model.body.removeFromParent();
      choosePet(next.pet);
      studio.add(pet.mesh);
      pet.pose(angle);
      renderer.render(studio, petCamera);
      return;
    }
    yard.group.add(pet.mesh);
    dress(next);
    model.body.position.y = 0;
    model.body.scale.y = 1;
    model.feet.forEach((foot) => {
      foot.position.z = 0.065;
    });
    model.body.rotation.y = angle;
    studio.add(model.body);
    renderer.render(studio, mode === "face" ? closeCamera : portrait);
  }
  function restore(next: Appearance) {
    choosePet(next.pet);
    yard.group.add(pet.mesh);
    dress(next);
    scene.add(model.body);
    resize();
  }
  let framing = 0;
  function resize() {
    if (model.body.parent === studio || pet.mesh.parent === studio) {
      return;
    }
    const aspect = innerWidth / innerHeight;
    const halfHeight = Math.max(6.6, 4.2 / aspect);
    camera.top = halfHeight * (1 - framing);
    camera.bottom = -halfHeight * (1 + framing);
    camera.right = halfHeight * aspect;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
    if (resolution === "native") {
      renderer.setSize(innerWidth, innerHeight, false);
      return;
    }
    const height = Math.min(
      innerHeight,
      Math.round(halfHeight * (resolution === "fine" ? 48 : 36)),
    );
    renderer.setSize(Math.round(height * aspect), height, false);
  }
  function setResolution(next: Resolution) {
    resolution = next;
    canvas.style.imageRendering = next === "native" ? "auto" : "pixelated";
    resize();
  }
  window.addEventListener("resize", resize);
  resize();
  function draw(
    player: ReturnType<typeof createWalker>,
    moving: boolean,
    yaw: number,
    time: number,
    dt: number,
    follower: ReturnType<typeof companionTrail>["follower"],
  ) {
    let target = life.talking ? 0.48 : 0;
    let zoom = 1;
    if (life.dining) {
      yaw = 0.49;
      target = 0.11;
      zoom = Math.min(1.82, camera.right / 3.15);
    }
    if (framing !== target || camera.zoom !== zoom) {
      camera.zoom +=
        Math.sign(zoom - camera.zoom) *
        Math.min(Math.abs(zoom - camera.zoom), dt * 4);
      const halfHeight = (camera.top - camera.bottom) / 2;
      framing +=
        Math.sign(target - framing) *
        Math.min(Math.abs(target - framing), dt * 2.4);
      camera.top = halfHeight * (1 - framing);
      camera.bottom = -halfHeight * (1 + framing);
      camera.updateProjectionMatrix();
    }
    if (yaw !== lastYaw) {
      // Leave space above the walker for the rooflines.
      camera.position.set(14 * Math.sin(yaw), 12.75, 14 * Math.cos(yaw));
      camera.lookAt(0, 1.6, 0);
      lastYaw = yaw;
    }
    // Scroll the ground under the camera so a long walk never reaches an edge.
    const altitude = elevation(player);
    view(player.x < trailhead ? altitude : 0, yaw, current === "winter");
    shadow.rotation.y =
      altitude === 0
        ? 0
        : Math.atan(
            (elevation({ x: player.x + 0.2, z: player.z }) -
              elevation({ x: player.x - 0.2, z: player.z })) /
              0.4,
          );
    ground.position.set(-player.x % 16, -altitude, -player.z % 16);
    yard.place(player, camera, dt);
    pet.place(follower, time, life.eating > 0 && !life.dining);
    showMeals(follower);
    showBowl(life.inventory.displayed);
    illuminate(life.minutes, current === "winter", life.dining);
    const strength = lamplight(life.minutes);
    yard.lightWindows(strength);
    lights(player, strength, carrying, life.dining);
    drawResidents(time, dt);
    animateWalker(
      model,
      player,
      moving,
      time,
      life.dining ? "supper" : undefined,
    );
    renderer.render(scene, camera);
    // Reuse this frame's culling data instead of scanning on skipped frames.
    if (framing !== target || camera.zoom !== zoom) {
      return true;
    }
    return (
      !life.talking &&
      life.actors.some((actor) => yard.visibleMotion(actor.pose, actor.moving))
    );
  }
  let current: Season = "spring";
  function setSeason(next: Season) {
    if (next === current) {
      return;
    }
    current = next;
    const old = ground.material.map;
    ground.material.map = field(next);
    old?.dispose();

    yard.setSeason(next);
  }
  return {
    setLantern(on: boolean) {
      carrying = on;
    },
    setResolution,
    setSeason,
    draw,
    preview,
    restore,
    updateAmbient: yard.updateAmbient,
  };
}
