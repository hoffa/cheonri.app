import * as T from "three";
import { Architecture } from "./architecture.ts";
import { roof } from "./hanok.ts";
import { temple, templeCourt } from "./content/temple.ts";
import { heightAt, detailReach } from "./terrain.ts";
import { occlusionFade, type sceneryLayer } from "./visibility.ts";
import { paperTint, windowLight, type Pane } from "./window-light.ts";
import type { Direction } from "./walk.ts";

const red = 0x963828;
const green = 0x206c5b;
const granite = 0xb0a99a;
const dark = 0x696065;
const gold = 0xf4bc54;
const column = new T.CylinderGeometry(0.5, 0.5, 1, 8).toNonIndexed();
const bud = new T.IcosahedronGeometry(0.5);
const shoulder = new T.CylinderGeometry(0.3, 0.5, 1, 4)
  .rotateY(Math.PI / 4)
  .scale(Math.SQRT2, 1, Math.SQRT2)
  .toNonIndexed();

function hall(m: Architecture, panes: Pane[]) {
  m.patterned("granite", 0, 0.2, 0, 7.95, 0.4, 4.55, 0xc6c3b9);
  m.add(0, 0.43, 0, 8.12, 0.13, 4.64, 0xddd0b7);
  m.add(0, 1.65, -0.14, 7.36, 2.36, 3.3, red);
  for (const side of [-1, 1]) {
    m.add(0, 2.66, side * 2, 8.06, 0.35, 0.34, green);
    m.add(0, 2.61, side * 2, 8.09, 0.055, 0.36, gold);
    m.add(side * 3.72, 2.66, 0, 0.35, 0.32, 4.12, green);
    for (let i = -9; i <= 9; i++) {
      m.add(
        i * 0.41,
        2.82,
        side * 2.23,
        0.19,
        0.14,
        0.46,
        i % 2 ? 0xf3db98 : 0x54978a,
      );
    }

    for (const x of [-3.6, -1.2, 1.2, 3.6]) {
      m.add(x, 0.58, side * 1.93, 0.46, 0.21, 0.46, granite);
      m.add(x, 1.58, side * 1.93, 0.32, 1.97, 0.32, red, column);
      m.add(x, 2.39, side * 1.93, 0.55, 0.22, 0.54, green);
      m.add(x, 2.51, side * 2, 0.83, 0.1, 0.6, 0x72a990);
      m.add(x, 2.42, side * 2.2, 0.15, 0.13, 0.13, gold);
    }
  }

  for (const center of [-2.4, 0, 2.4]) {
    for (const dx of [-0.53, 0.53]) {
      const x = center + dx;
      m.add(x, 1.45, 1.56, 1.035, 1.89, 0.16, green);
      const start = m.vertices.length / 3;
      m.panel(
        "lattice",
        [x - 0.44, 2.25, 1.65],
        [x - 0.44, 0.97, 1.65],
        [x + 0.44, 0.97, 1.65],
        [x + 0.44, 2.25, 1.65],
        paperTint,
      );
      panes.push({ start, count: 6, warmth: 0.72 });
      m.add(x, 0.74, 1.66, 0.75, 0.3, 0.05, 0x387e68);
      m.add(x, 0.74, 1.7, 0.16, 0.17, 0.08, 0xe98b75, bud);
    }
  }

  // Lotus lanterns hanging from the front beam.
  for (const x of [-3, -1.8, -0.6, 0.6, 1.8, 3]) {
    const y = 2.05 + 0.1 * Math.cos(x * 3);
    m.add(x, 2.36, 2.32, 0.032, 0.6, 0.032, 0x6d4428);
    m.add(x, y, 2.32, 0.38, 0.41, 0.38, 0xffb15a, bud);
    for (let i = 0; i < 5; i++) {
      const a = (i * 2 * Math.PI) / 5;
      m.add(
        x + 0.138 * Math.cos(a),
        y - 0.04,
        2.32 + 0.138 * Math.sin(a),
        0.19,
        0.29,
        0.18,
        i % 2 ? 0xf24f69 : 0xff89a0,
        bud,
      );
    }

    m.add(x, y - 0.22, 2.32, 0.18, 0.08, 0.18, green);
    m.add(x, y - 0.36, 2.32, 0.055, 0.22, 0.055, gold);
  }

  roof(m, "giwa");
}

function pagoda(m: Architecture) {
  m.patterned("granite", 0, 0.13, 0, 2.04, 0.26, 2.04, dark);
  m.patterned("granite", 0, 0.46, 0, 1.53, 0.45, 1.53, 0xc6c3b9);
  m.patterned("granite", 0, 0.74, 0, 1.82, 0.17, 1.82, 0xeae2cf);
  let y = 0.825;
  for (let i = 0; i < 3; i++) {
    const w = 1.04 - i * 0.15;
    const h = i === 0 ? 0.76 : 0.36;
    m.patterned("granite", 0, y + h / 2, 0, w, h, w, 0xc6c3b9);
    for (const x of [-1, 1]) {
      for (const z of [-1, 1]) {
        m.patterned(
          "granite",
          x * (w / 2 - 0.05),
          y + h / 2,
          z * (w / 2 - 0.05),
          0.15,
          h,
          0.15,
          0xd9d1bf,
        );
      }
    }

    y += h;
    m.patterned("granite", 0, y + 0.06, 0, w * 1.44, 0.12, w * 1.44, dark);
    m.patterned("granite", 0, y + 0.17, 0, w * 1.71, 0.13, w * 1.71, 0xe4decc);
    m.patterned(
      "granite",
      0,
      y + 0.32,
      0,
      w * 1.71,
      0.2,
      w * 1.71,
      0xb5afa5,
      shoulder,
    );
    y += 0.42;
  }

  m.patterned("granite", 0, y + 0.12, 0, 0.52, 0.24, 0.52, 0xc6c3b9);
  m.add(0, y + 0.46, 0, 0.17, 0.62, 0.17, dark, column);
  for (let i = 0; i < 3; i++) {
    const d = 0.41 - i * 0.095;
    m.add(0, y + 0.31 + i * 0.16, 0, d, 0.128, d, 0xc5ab71, column);
  }
}

function lantern(m: Architecture, panes: Pane[]) {
  m.patterned("granite", 0, 0.12, 0, 0.74, 0.24, 0.74, 0xc6c3b9, column);
  m.add(0, 0.52, 0, 0.33, 0.67, 0.33, dark, column);
  m.patterned("granite", 0, 0.87, 0, 0.71, 0.17, 0.71, 0xc6c3b9, column);
  const start = m.vertices.length / 3;
  m.add(0, 1.15, 0, 0.43, 0.43, 0.43, paperTint, column);
  panes.push({ start, count: m.vertices.length / 3 - start, warmth: 1 });
  for (const side of [-1, 1]) {
    m.add(0.21 * side, 1.15, 0, 0.1, 0.44, 0.37, dark);
  }

  m.patterned("granite", 0, 1.48, 0, 0.85, 0.26, 0.85, 0xc6c3b9, shoulder);
  m.add(0, 1.69, 0, 0.24, 0.25, 0.24, dark, bud);
}

function bell(m: Architecture) {
  const bronze = 0x426b5a;
  m.add(0, 0.11, 0, 2.6, 0.22, 1.46, granite);
  for (const s of [-1, 1]) {
    m.add(s * 1.07, 1.32, 0, 0.23, 2.3, 0.25, red, column);
    m.add(s * 1.07, 2.32, 0, 0.47, 0.27, 0.45, green);
  }

  m.add(0, 2.51, 0, 2.75, 0.22, 0.52, red);
  for (const side of [-1, 1]) {
    const z = side * 0.99;
    m.panel(
      "giwa",
      [-1.53 * side, 3.12, 0],
      [-1.65 * side, 2.66, z],
      [1.65 * side, 2.66, z],
      [1.53 * side, 3.12, 0],
    );
    m.add(0, 2.59, z, 3.3, 0.15, 0.13, 0x384356);
    m.add(0, 2.47, side * 0.41, 2.83, 0.15, 0.16, green);
  }

  m.add(0, 3.12, 0, 3.21, 0.14, 0.22, 0x505368);
  m.add(0, 2.18, 0, 0.19, 0.6, 0.19, dark);
  m.add(0, 1.87, 0, 0.98, 0.49, 0.98, bronze, bud);
  m.add(0, 1.32, 0, 1.04, 1.14, 1.04, bronze, column);
  for (const y of [0.76, 0.91, 1.73]) {
    m.add(0, y, 0, 1.09, 0.085, 1.09, 0x968450, column);
  }

  m.add(0, 1.27, 0.52, 0.29, 0.29, 0.08, 0xb59852, bud);
}

const builders = { hall, pagoda, bell, lantern };
export function templePart(kind: keyof typeof builders) {
  const m = new Architecture();
  const panes: Pane[] = [];
  builders[kind](m, panes);
  const geometry = m.finish();

  return { geometry, light: windowLight(geometry, panes) };
}

export function templeScenery(
  layer: ReturnType<typeof sceneryLayer>,
  material: T.MeshLambertMaterial,
) {
  const slots = templeCourt.map((part) => ({
    part,
    fade: occlusionFade(material),
  }));
  const hit = new T.Vector3();

  function load() {
    return slots.map(({ part, fade }) => {
      const { geometry, light } = templePart(part.kind);
      const mesh = new T.Mesh(geometry, material);
      mesh.position.set(
        temple.x + part.x,
        heightAt(temple.x, temple.z),
        temple.z + part.z,
      );

      return { mesh, light, bounds: layer.add(mesh), fade };
    });
  }

  let parts: ReturnType<typeof load> | undefined;
  let strength = 0;

  return {
    light(value: number) {
      strength = value;
    },

    place(p: Direction, sight: T.Ray, dt: number) {
      if (
        Math.hypot(p.x - temple.x, p.z - temple.z) >
        detailReach + temple.radius
      ) {
        if (parts) {
          for (const { mesh } of parts) {
            layer.remove(mesh);
            mesh.geometry.dispose();
          }

          parts = undefined;
        }

        return;
      }

      parts ??= load();
      for (const { mesh, light, bounds, fade } of parts) {
        light(strength);
        mesh.material = fade(sight.intersectBox(bounds, hit) !== null, dt);
      }
    },
  };
}
