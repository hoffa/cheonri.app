import { elevation } from "./crossings.ts";
import * as T from "three";
import { Model } from "./model";
import type { Life } from "./simulation/life";
import type { companionTrail } from "./companion";
import { day } from "./simulation/story";
const dish = new T.CylinderGeometry(0.5, 0.34, 1, 12).toNonIndexed();
const mound = new T.SphereGeometry(0.5, 10, 5).toNonIndexed();

function rice(m: Model, x: number, y: number, z: number) {
  m.add(x, y, z, 0.32, 0.17, 0.32, 0xa7ded2, dish);
  m.add(x, y + 0.09, z, 0.3, 0.11, 0.3, 0xfff5d7, mound);
}

function supperTable() {
  const m = new Model();
  for (const side of [-1, 1]) {
    for (const end of [-1, 1]) {
      m.add(side * 0.62, 0.2, end * 0.45, 0.11, 0.4, 0.11, 0x6e3021);
    }

    rice(m, side * 0.57, 0.54, -0.12);
    m.add(side * 0.55, 0.48, 0.16, 0.36, 0.035, 0.034, 0xf7c27d);
  }

  m.add(0, 0.39, 0, 1.65, 0.13, 1.24, 0x983d21);
  rice(m, 0, 0.54, 0.37);
  for (const side of [-1, 1]) {
    m.add(0.193 * side, 0.495, -0.08, 0.32, 0.08, 0.32, 0xffe6ae, dish);
    m.add(
      0.193 * side,
      0.55,
      -0.08,
      0.29,
      0.13,
      0.29,
      side > 0 ? 0xd03f23 : 0x5e913a,
      mound,
    );
  }

  return m.finish();
}

export function meals(group: T.Group, life: Life) {
  const material = new T.MeshLambertMaterial({ vertexColors: true });
  const pet = new Model();
  rice(pet, 0, 0.09, 0);
  const tea = new Model();
  const sweet = new Model();
  for (const side of [-1, 1]) {
    tea.add(side * 0.48, 0.55, -0.45, 0.17, 0.18, 0.17, 0xf6d695, dish);
    sweet.add(side * 0.12, 0.52, -0.43, 0.2, 0.1, 0.2, 0xe18a23, dish);
  }

  const table = new T.Mesh(supperTable(), material);
  const cups = new T.Mesh(tea.finish(), material);
  const cakes = new T.Mesh(sweet.finish(), material);
  const food = new T.Mesh(pet.finish(), material);
  table.add(cups, cakes);
  table.position.set(0, 0, -1.82);
  group.add(table, food);

  return (follower: ReturnType<typeof companionTrail>["follower"]) => {
    table.visible = life.dining;
    if (table.visible) {
      const today = day(life.minutes);
      cups.visible = life.memories.tea === today;
      cakes.visible = life.memories.gift === today;
    }

    food.visible = life.eating > 0 && !life.dining;
    if (food.visible) {
      food.position.set(
        follower.x + Math.sin(follower.facing) * 0.56,
        elevation(follower),
        follower.z + Math.cos(follower.facing) * 0.56,
      );
    }
  };
}
