import * as T from "three";
import type { Architecture } from "./architecture.ts";

const timber = 0x663723;
const pole = 0x995533;
const round = new T.CylinderGeometry(0.5, 0.5, 1, 8).toNonIndexed();
const fruit = new T.IcosahedronGeometry(0.5);

// A small gable shared by the courtyard gate and public noticeboard.
function canopy(
  m: Architecture,
  x: number,
  y: number,
  z: number,
  width: number,
) {
  m.add(x, y, z, width, 0.13, 0.89, timber);
  for (const s of [-1, 1]) {
    const a = x - (s * width) / 2;
    const b = x + (s * width) / 2;
    const eave = z + s * 0.54;
    m.panel(
      "cap",
      [a, y + 0.36, z],
      [a, y + 0.04, eave],
      [b, y + 0.04, eave],
      [b, y + 0.36, z],
    );
    m.add(x, y, eave, width, 0.13, 0.14, 0x344054);
  }

  m.add(x, y + 0.36, z, width + 0.08, 0.1, 0.14, 0x485367);
}

export function gate(m: Architecture, x: number, z: number) {
  m.add(x, 0.1, z, 3, 0.2, 0.82, 0xaba08e);
  m.add(x, 1.18, z, 2.68, 2, 0.21, timber);
  for (const s of [-1, 1]) {
    m.add(x + s * 1.34, 1.1, z, 0.27, 2.2, 0.36, 0x913e29);
    m.add(x + s * 1.34, 0.22, z, 0.32, 0.44, 0.44, 0x847871);
    const face = z + s * 0.115;
    const a = x - s * 1.23;
    const b = x + s * 1.23;
    m.panel(
      "planks",
      [a, 2.18, face],
      [a, 0.2, face],
      [b, 0.2, face],
      [b, 2.18, face],
    );
    m.add(x, 1.19, face, 0.06, 2, 0.065, 0x432622);
    for (const i of [-1, 1]) {
      m.add(x + i * 0.17, 1.14, z + s * 0.14, 0.19, 0.22, 0.06, 0x302632);
      m.add(x + i * 0.17, 1.14, z + s * 0.18, 0.08, 0.08, 0.06, 0xdfab58);
    }
  }

  canopy(m, x, 2.24, z, 3.24);
}

export function notices(m: Architecture, x: number, z: number) {
  for (const s of [-1, 1]) {
    m.add(x + s * 0.94, 1, z, 0.14, 2, 0.16, timber);
    m.add(x + s * 0.94, 0.12, z, 0.25, 0.24, 0.28, 0x897765);
  }

  m.add(x, 1.28, z, 1.86, 1.29, 0.12, pole);
  for (const i of [-1, 0, 1]) {
    const cx = x + i * 0.53;
    const cy = 1.3 + i * 0.075;
    m.add(cx, cy, z + 0.07, 0.45, 0.78, 0.026, i === 0 ? 0xffebbc : 0xe3c990);
    for (const col of [-1, 0, 1]) {
      m.add(
        cx + col * 0.1,
        cy + 0.08,
        z + 0.09,
        0.038,
        0.35 + col * 0.09,
        0.02,
        0x806343,
      );
    }

    m.add(cx - 0.11, cy - 0.24, z + 0.09, 0.11, 0.11, 0.02, 0xb5402c);
  }

  canopy(m, x, 2, z, 2.34);
}

export function fence(m: Architecture, x: number, z: number) {
  for (const s of [-1, 1]) {
    m.add(x, 0.56 + s * 0.22, z, 3.2, 0.11, 0.14, 0x84502f);
  }

  for (let i = -5; i <= 5; i++) {
    const h = 1.01 + Math.cos(i * 13.9) * 0.08;
    m.add(x + i * 0.29, h / 2, z + 0.08, 0.105, h, 0.12, 0xc3954c);
  }
}

export function persimmons(m: Architecture, x: number, z: number) {
  for (const s of [-1, 1]) {
    m.add(x + s * 1.06, 0.88, z, 0.12, 1.76, 0.14, timber);
    m.add(x + s * 1.06, 0.08, z, 0.18, 0.16, 0.68, timber);
  }

  m.add(x, 1.72, z, 2.48, 0.13, 0.14, pole);
  for (let i = -2; i <= 2; i++) {
    const cx = x + i * 0.37;
    m.add(cx, 1.14, z, 0.033, 1.12, 0.033, 0xe3b776);
    for (let j = 0; j < 4; j++) {
      m.add(
        cx,
        1.45 - j * 0.29 + Math.sin(i) * 0.045,
        z,
        0.29,
        0.24,
        0.29,
        (i + j) % 2 ? 0xc55724 : 0xee872d,
        fruit,
      );
    }
  }
}

const roll = round.clone().rotateZ(Math.PI / 2);
export function grain(m: Architecture, x: number, z: number) {
  for (const i of [-1, 0, 1]) {
    const cy = i === 0 ? 0.71 : 0.26;
    const cz = z + i * 0.28;
    m.add(x, cy, cz, 1.14, 0.54, 0.56, 0xd39d4c, roll);
    for (const s of [-1, 1]) {
      m.add(x + s * 0.34, cy, cz, 0.069, 0.58, 0.59, 0x86552c, roll);
    }
  }
}

// Bolts of cloth at the open sales counter below the raised shutters.
export function clothCounter(
  m: Architecture,
  width: number,
  front: number,
  height: number,
) {
  m.add(0, 0.72, front - 0.33, width, 0.68, 0.64, timber);
  m.add(0, 1.08, front - 0.33, width + 0.14, 0.09, 0.83, 0xb6723c);
  for (const [i, tint] of [
    0x315076, 0x548477, 0xd09845, 0xb64738, 0x774567, 0x45678c,
  ].entries()) {
    const x = ((i - 2.5) * width) / 6;
    m.add(x, 1.16, front - 0.29, width / 7, 0.12, 0.81, tint);
    m.add(x, 0.91, front + 0.12, width / 7, 0.58, 0.08, tint);
    m.add(x, 0.71, front + 0.16, width / 7, 0.048, 0.025, 0xeac68a);
  }

  for (const s of [-1, 1]) {
    m.add(
      s * width * 0.25,
      height - 0.6,
      front,
      width * 0.49,
      0.68,
      0.06,
      0x36536a,
    );
    m.add(
      s * width * 0.25,
      height - 0.8,
      front + 0.04,
      width * 0.49,
      0.046,
      0.036,
      0x94bbaa,
    );
  }
}
