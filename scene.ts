import { worldSize, portraitSize, portraitSpan } from "./pixels.ts";
import { followCamera, type Orbit } from "./orbit.ts";
import { outlook } from "./horizon.ts";
import { elevation } from "./crossings.ts";
import { meals } from "./meals";
import { lanterns, lamplight } from "./lanterns";
import { daylight } from "./daylight";
import { displayBowl } from "./bowl";
import { animateWalker, residents } from "./residents";
import type { Life } from "./simulation/life";
import type { Season } from "./seasons";
import { petModel } from "./pet";
import type { companionTrail } from "./companion";
import { courtyard } from "./courtyard";
import type { PreviewMode, Appearance } from "./appearance";
import { walker } from "./character";
import * as T from "three";
import type { createWalker } from "./walk";

export function walkingScene(
  canvas: HTMLCanvasElement,
  look: Appearance,
  life: Life,
) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true });
  const scene = new T.Scene();
  const orbit = followCamera();
  const { camera } = orbit;
  let carrying = false;
  const lights = lanterns(scene);

  const sun = new T.DirectionalLight(0xffebca, 2.15);
  sun.position.set(-5, 8, 3);
  const yard = courtyard();
  const vista = outlook(scene, yard.group, yard.groundTint);

  let pet = petModel(look.pet);
  yard.group.add(pet.mesh);
  scene.add(yard.group);
  let model = walker(look);
  const shadowNormal = new T.Vector3();
  const up = new T.Vector3(0, 0, 1);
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
    yard.groundTint,
    yard.pathTint,
    shadow.material.color,
  );
  const showMeals = meals(yard.group, life);
  const showBowl = displayBowl(yard.village);
  scene.add(sun, sky, model.body, shadow);

  const drawResidents = residents(yard.village, life, shadow);
  // The fitting room borrows the game canvas while the simulation is paused.
  const studio = new T.Scene();
  studio.add(sun.clone(), new T.HemisphereLight(0xfff6e8, 0xffcec2, 1.9));
  const half = portraitSpan / 2;
  const portrait = new T.OrthographicCamera(
    -half,
    half,
    half + 0.08,
    0.08 - half,
    0.1,
    20,
  );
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
    const size = portraitSize.height;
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

  function resize() {
    if (model.body.parent === studio || pet.mesh.parent === studio) {
      return;
    }

    const { width, height } = worldSize(innerWidth / innerHeight);
    renderer.setSize(width, height, false);
  }

  window.addEventListener("resize", resize);
  resize();

  function draw(
    player: ReturnType<typeof createWalker>,
    moving: boolean,

    time: number,
    dt: number,
    follower: ReturnType<typeof companionTrail>["follower"],
  ) {
    const normal = shadowNormal
      .set(
        elevation({ x: player.x - 0.5, z: player.z }) -
          elevation({ x: player.x + 0.5, z: player.z }),
        1,
        elevation({ x: player.x, z: player.z - 0.5 }) -
          elevation({ x: player.x, z: player.z + 0.5 }),
      )
      .normalize();
    shadow.quaternion.setFromUnitVectors(up, normal);
    shadow.position.y =
      0.018 -
      (normal.x * shadow.position.x + normal.z * shadow.position.z) / normal.y;
    vista(orbit.place(player, innerWidth / innerHeight), player, current);
    yard.place(player, camera, dt);
    pet.place(follower, time, life.eating > 0 && !life.dining);
    showMeals(follower);
    showBowl(life.inventory.displayed);
    illuminate(life.minutes, current === "winter", life.dining);
    const strength = lamplight(life.minutes);
    yard.lightWindows(strength);
    lights(player, strength, carrying, life.dining, camera);
    if (yard.village.visible) {
      drawResidents(time, dt);
    }

    animateWalker(
      model,
      player,
      moving,
      time,
      life.dining ? "supper" : undefined,
    );
    renderer.render(scene, camera);

    // Reuse this frame's culling data instead of scanning on skipped frames.
    return (
      !life.talking &&
      yard.village.visible &&
      life.actors.some((actor) => yard.visibleMotion(actor.pose, actor.moving))
    );
  }

  let current: Season = "spring";

  function setSeason(next: Season) {
    if (next === current) {
      return;
    }

    current = next;
    yard.setSeason(next);
  }

  return {
    advance(request: Orbit, dt: number) {
      let focus: "walk" | "meal" | "talk" = "walk";
      if (life.dining) {
        focus = "meal";
      } else if (life.talking) {
        focus = "talk";
      }

      return orbit.advance(request, dt, innerWidth / innerHeight, focus);
    },

    setLantern(on: boolean) {
      carrying = on;
    },
    setSeason,
    draw,
    preview,
    restore,
    updateAmbient: yard.updateAmbient,
  };
}
