import type { Group } from "three";
import type { modelParts } from "./model-parts.ts";
import { coversPin, isBinyeo, type Appearance } from "./appearance.ts";

type Parts = Pick<ReturnType<typeof modelParts>, "oval" | "surface">;

export function winterCap(
  hat: "jobawi" | "ayam",
  head: Group,
  { surface, oval }: Parts,
) {
  const flaps = hat === "jobawi";
  const cloth = flaps ? 0x392137 : 0x212337;
  const trim = flaps ? 0x9c2241 : 0xffebc6;
  const silk = flaps ? 0xcf243a : 0x167a75;
  const gold = 0xffbc41;
  // The crown stays open above the forehead band.
  const band = surface([
    [0.555, 0.155, cloth],
    [0.592, 0.17, trim],
    [0.595, 0.222, trim],
    [0.594, 0.233, cloth],
    [0.57, 0.39, cloth],
    [0.458, 0.513, cloth],
    [0.38, 0.531, trim],
  ]);
  band
    .translate(0, 0, -0.038)
    .rotateX(head.rotation.x)
    .translate(0, head.position.y, 0);
  for (const s of [-1, 1]) {
    if (flaps) {
      oval(head, cloth, s * 0.491, 0.014, -0.054, 0.118, 0.324, 0.352, false);
      oval(head, trim, s * 0.49, -0.21, 0.096, 0.105, 0.094, 0.178);
    } else {
      oval(
        head,
        silk,
        s * 0.078,
        -0.028,
        -0.565,
        0.073,
        0.435,
        0.043,
        false,
      ).rotation.z = s * 0.15;
    }
  }

  oval(head, silk, 0, 0.372, 0.532, 0.045, 0.165, 0.039);
  oval(head, gold, 0, 0.42, 0.535, 0.068, 0.06, 0.055);
  oval(head, 0xffedbf, 0, 0.42, 0.579, 0.032, 0.032, 0.027);
  oval(head, silk, 0, 0.238, 0.578, 0.061, 0.097, 0.048);
}

export function hairOrnament(
  look: Appearance,
  head: Group,
  body: Group,
  oval: Parts["oval"],
) {
  if (coversPin(look)) {
    return;
  }
  if (isBinyeo(look.pin)) {
    const low = look.hair === "jjok";
    const z = low ? -0.53 : -0.365;
    let y = look.hair === "bun" ? 0.48 : 0.25;
    if (low) {
      y = -0.16;
    }

    if (look.pin === "wood") {
      oval(head, 0x92502a, 0, y, z, 0.51, 0.029, 0.029, false).rotation.z =
        0.11;
      oval(head, 0xbe7945, 0.49, y + 0.053, z, 0.076, 0.052, 0.054);

      return;
    }

    oval(head, 0xffc456, 0, y, z, 0.61, 0.023, 0.022, false).rotation.z = 0.11;
    oval(head, 0x1db6a1, 0.597, y + 0.065, z, 0.096, 0.082, 0.076);
    oval(head, 0xffefbe, 0.67, y + 0.075, z, 0.05, 0.055, 0.047);
    oval(head, 0xcb2850, 0.59, y - 0.047, z + 0.005, 0.031, 0.092, 0.034);
    oval(head, 0xffc456, 0.59, y - 0.146, z + 0.005, 0.041, 0.052, 0.041);
  } else if (look.pin === "daenggi") {
    const braided = look.hair === "braid";
    const anchor = braided ? body : head;
    const knot = braided ? 0.797 : -0.089;
    const depth = braided ? -0.541 : -0.477;
    for (const s of [-1, 1]) {
      oval(
        anchor,
        0xb91539,
        s * 0.101,
        knot - 0.234,
        depth - (braided ? 0.108 : 0.033),
        0.073,
        0.284,
        0.039,
        false,
      ).rotation.set(0.29 * (braided ? 1 : 0), 0, s * 0.22);
      oval(
        anchor,
        0xffb642,
        s * 0.14,
        knot - 0.411,
        depth - (braided ? 0.142 : 0.065),
        0.067,
        0.028,
        0.016,
      );
    }

    oval(anchor, 0xe12c42, 0, knot, depth, 0.144, 0.083, 0.091);
    oval(anchor, 0xffce60, 0, knot - 0.009, depth - 0.084, 0.042, 0.041, 0.023);
  } else if (look.pin !== "none") {
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5;
      oval(
        head,
        look.pin === "gold" ? 0xffb637 : 0xff6284,
        0.416 + 0.091 * Math.sin(a),
        0.219 + 0.091 * Math.cos(a),
        0.31,
        0.069,
        0.07,
        0.058,
      );
    }

    oval(head, 0xffcd54, 0.416, 0.219, 0.36, 0.053, 0.055, 0.042);
  }
}
