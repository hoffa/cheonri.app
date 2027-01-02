import { groundStamp } from "./ground-stamp.ts";
import { contactShadow } from "./contact.ts";
import { worldSize, portraitSize, portraitSpan } from "./pixels.ts";
import { followCamera, type Orbit } from "./orbit.ts";
import { outlook } from "./horizon.ts";
import { meals } from "./meals";
import { lanterns, lamplight } from "./lanterns";
import { daylight } from "./daylight";
import type { Profile } from "./simulation/pottery";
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

  const sun = new T.DirectionalLight(0xffebca, 2.15);
  sun.position.set(-5, 8, 3);
  const yard = courtyard();
  const lights = lanterns(scene, yard.group);
  const vista = outlook(scene, yard.group, yard.groundTint);

  let pet = petModel(look.pet);
  yard.group.add(pet.mesh);
  scene.add(yard.group);
  let model = walker(look);
  const shadow = contactShadow(0.73, 0.39);
  shadow.position.set(0.11, 0.016, -0.06);
  const playerShade = groundStamp(0.73, shadow.material);
  const petShade = groundStamp(0.45, shadow.material);
  yard.group.add(playerShade.mesh, petShade.mesh);
  const sky = new T.HemisphereLight(0xfff6e8, 0xffcec2, 1.55);
  const illuminate = daylight(
    sun,
    sky,
    yard.groundTint,
    yard.pathTint,
    shadow.material.color,
  );
  const showMeals = meals(yard.group, life);
  let child = false;
  let showBowl = displayBowl(yard.village);
  scene.add(sun, sky, model.body);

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

  let studioCamera: T.OrthographicCamera | undefined;

  function sizePreview() {
    const size = portraitSize(
      innerWidth,
      innerHeight,
      canvas.getBoundingClientRect().height,
    );
    if (canvas.width !== size || canvas.height !== size) {
      renderer.setSize(size, size, false);
    }
  }

  function preview(next: Appearance, angle: number, mode: PreviewMode) {
    if (!studioCamera) {
      sizePreview();
    }
    if (mode === "pet") {
      model.body.removeFromParent();
      choosePet(next.pet);
      studio.add(pet.mesh);
      pet.pose(angle);
      studioCamera = petCamera;
      renderer.render(studio, studioCamera);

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
    studioCamera = mode === "face" ? closeCamera : portrait;
    renderer.render(studio, studioCamera);
  }

  function restore(next: Appearance) {
    studioCamera = undefined;
    choosePet(next.pet);
    yard.group.add(pet.mesh);
    dress(next);
    scene.add(model.body);
    resize();
  }

  function resize() {
    if (studioCamera) {
      sizePreview();
      renderer.render(studio, studioCamera);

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
    playerShade.place(player.x + 0.11, player.z - 0.06);
    petShade.place(follower.x, follower.z);
    const active = orbit.place(player, innerWidth / innerHeight);
    yard.place(player, camera, dt);
    pet.place(follower, time, life.eating > 0 && !life.dining);
    showMeals(follower);
    showBowl(life.inventory.displayed);
    illuminate(life.minutes, current === "winter", life.dining);
    vista(active, player, current, camera);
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
    if (child) {
      model.body.scale.set(0.7, 0.7 * model.body.scale.y, 0.7);
    }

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
    renderer,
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

    setChild(young: boolean) {
      child = young;
      model.body.scale.setScalar(1);
    },

    displayKeepsake(bowl: Profile) {
      displayBowl(
        yard.village,
        -0.42,
        0.59,
      )({ profile: bowl, id: 0, glazed: false });
      showBowl = displayBowl(yard.village, 0.27);
    },
    setSeason,
    draw,
    preview,
    restore,
    updateAmbient: yard.updateAmbient,
  };
}
