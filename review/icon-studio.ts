import * as T from "three";
import { initialLook } from "../appearance.ts";
import { walker } from "../character.ts";
import { petModel } from "../pet.ts";
import {
  icons,
  iconColumns,
  angleFor,
  equip,
  shelves,
  type Rack,
  type Item,
} from "../wardrobe-stock.ts";

const size = 64;
const renderer = new T.WebGLRenderer({ alpha: true });
renderer.setSize(size, size);
const scene = new T.Scene();
const key = new T.DirectionalLight(0xffebca, 2.15);
key.position.set(-5, 8, 3);
scene.add(key, new T.HemisphereLight(0xfff6e8, 0xffcec2, 1.9));
const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 20);

const sheet = document.createElement("canvas");
sheet.width = size * iconColumns;
sheet.height = size * Math.ceil(icons.length / iconColumns);
const ctx = sheet.getContext("2d");
if (!ctx) {
  throw new Error("Missing atlas canvas");
}

function frame(y: number, span: number, tilt: number, x = 0) {
  camera.position.set(x, y + tilt, 8);
  camera.lookAt(x, y, 0);
  camera.zoom = 2 / span;
  camera.updateProjectionMatrix();
}

function render(rack: Rack, item: Item) {
  const base = {
    ...initialLook,
    pin: "none" as const,
    cheeks: "bare" as const,
  };
  const look = equip(base, item);
  const part = shelves[rack].model;
  if (part === "pet") {
    const pet = petModel(look.pet);
    pet.pose(0.45);
    scene.add(pet.mesh);
    frame(0.42, 1.34, 1.2);
    renderer.render(scene, camera);
    pet.dispose();

    return;
  }

  const model = walker(look, part);
  const { body } = model;
  body.rotation.y = angleFor(item) ?? 0;
  switch (part) {
    case "jacket":
      frame(0.994, 1.57, 1);
      break;
    case "bottom":
      frame(0.59, 1.35, 1.25);
      body.rotation.y = 0.23;
      break;
    case "shoes":
      frame(0.12, 0.82, 6);
      body.rotation.y = -0.39;
      break;
    case "wrap":
      frame(1.04, 1.06, 1.3);
      break;
    case "ornament":
      frame(0.7, 0.77, 0, 0.19);
      break;
    case "head":
      frame(1.68, 1.57, 2.55);
      if (rack === "hat") {
        frame(1.82, 1.98, 2.25);
      }
      if (rack === "hair") {
        if (!body.rotation.y) {
          body.rotation.y = 0.49;
        }

        frame(1.62, 1.9, 2.8);
      }
      if (rack === "pin") {
        frame(1.61, 1.86, 2.25);
      }

      break;
  }

  scene.add(body);
  renderer.render(scene, camera);
  scene.remove(body);
  model.dispose();
}

icons.forEach(({ rack, item }, i) => {
  if (
    item.parts.ornament === "none" ||
    item.parts.wrap === "none" ||
    item.parts.coat === "none"
  ) {
    return;
  }

  render(rack, item);
  ctx.drawImage(
    renderer.domElement,
    (i % iconColumns) * size,
    Math.floor(i / iconColumns) * size,
  );
});
renderer.dispose();
document.body.append(sheet);
