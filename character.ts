import { jacketFor, skirtFor } from "./hanbok.ts";
import { loft } from "./loft.ts";
import { winterCap, hairOrnament } from "./headwear.ts";
import { pendant } from "./norigae.ts";
import * as T from "three";
import { modelParts } from "./model-parts.ts";
import {
  accents,
  dyes,
  initialLook,
  tones,
  type Appearance,
} from "./appearance.ts";

export function walker(look: Appearance = initialLook) {
  const { body, oval, cloth, surface, face, bake, dispose } = modelParts(look);
  const head = new T.Group();
  body.add(head);
  head.position.y = 1.68;
  // Let the face catch the elevated camera while keeping the bun behind it.
  head.rotation.x = -0.32;
  const hair = 0x241d2b;
  const skin = tones[look.skin].color;

  const jacket = jacketFor(look);
  const skirt = skirtFor(look);
  const bottom = skirt ?? dyes[look[look.cut]];
  const sash = jacket?.tie ?? (look.cut === "skirt" ? bottom.color : 0xae3944);
  oval(head, hair, 0, 0.068, -0.09, 0.536, 0.495, 0.46);
  face(head);
  if (look.hat === "jobawi" || look.hat === "ayam") {
    winterCap(look.hat, head, { oval, surface });
  } else if (look.hat !== "none") {
    const black = 0x171826;
    const rim = 0x474252;
    const straw = 0xe6ad54;
    const reed = 0x956030;
    const hat =
      look.hat === "gat"
        ? surface([
            [0, 0, black],
            [0.77, 0, black],
            [0.78, 0.029, rim],
            [0.365, 0.055, black],
            [0.36, 0.1, rim],
            [0.303, 0.49, black],
            [0, 0.49, rim],
          ])
        : surface([
            [0.8, 0, reed],
            [0.8, 0.034, reed],
            [0.746, 0.09, straw],
            [0.54, 0.205, straw],
            [0.51, 0.225, reed],
            [0.48, 0.247, straw],
            [0.075, 0.49, straw],
            [0, 0.5, reed],
          ]);
    hat
      .translate(0, 0.37, -0.046)
      .rotateX(head.rotation.x)
      .translate(0, head.position.y, 0);
  } else if (look.hair === "sangtu") {
    oval(head, hair, 0, 0.6, -0.13, 0.145, 0.21, 0.143);
    oval(head, 0x534039, 0, 0.55, -0.14, 0.165, 0.05, 0.16);
  } else if (look.hair === "bun") {
    oval(head, hair, 0, 0.53, -0.32, 0.225, 0.225, 0.225);
    oval(head, sash, 0, 0.39, -0.28, 0.218, 0.09, 0.21);
  } else if (look.hair === "twin") {
    for (const side of [-1, 1]) {
      oval(head, hair, side * 0.455, 0.345, -0.19, 0.205, 0.21, 0.208);
      oval(head, sash, side * 0.4, 0.2, -0.08, 0.166, 0.05, 0.15);
    }
  }

  for (const s of [-1, 1]) {
    if (look.hair === "sangtu") {
      oval(
        head,
        0x35303b,
        s * 0.222,
        0.242,
        0.276,
        0.29,
        0.094,
        0.131,
      ).rotation.z = -s * 0.055;
    } else {
      oval(head, hair, s * 0.232, 0.278, 0.258, 0.313, 0.161, 0.18).rotation.z =
        -s * 0.38;
    }

    oval(head, hair, s * 0.443, 0.049, 0.11, 0.075, 0.207, 0.16);
    oval(head, skin, s * 0.466, -0.104, 0.093, 0.083, 0.092, 0.09);
  }

  hairOrnament(look, head, oval);
  if (look.cut === "skirt") {
    // Flared skirt with a narrow woven border, in one draw.
    const dye = bottom.color;
    const border = look.skirt === "hemp" ? dye : 0xffcc84;
    const skirtMesh = surface(
      [
        [0.55, 0.19, dye],
        [0.56, 0.23, border],
        [0.557, 0.25, border],
        [0.55, 0.29, dye],
        [0.521, 0.486, dye],
        [0.455, 0.69, dye],
        [0.379, 0.865, dye],
        [0.29, 0.994, dye],
      ],
      "skirt",
    );
    if (skirt) {
      skirtMesh
        .scale(skirt.fullness, 1 - skirt.lift / 0.804, skirt.fullness)
        .translate(0, (0.994 * skirt.lift) / 0.804, 0);
    }
  } else {
    for (const side of [-1, 1]) {
      cloth("pants", [
        [0.15, 0.106, 0.133],
        [0.247, 0.115, 0.134],
        [0.284, 0.166, 0.187],
        [0.4, 0.205, 0.219],
        [0.68, 0.213, 0.247],
        [0.889, 0.19, 0.192],
        [0.941, 0.148, 0.163],
      ]).translate(side * 0.175, 0, 0);
    }
  }

  oval(body, sash, 0.12, 0.884, 0.365, 0.039, 0.181, 0.023).rotation.z = 0.25;
  oval(body, sash, 0.046, 0.926, 0.352, 0.038, 0.125, 0.023).rotation.x = -0.17;
  const hem = (look.cut === "pants" ? 0.794 : 0.929) - (jacket?.length ?? 0);
  cloth("jacket", [
    [hem, 0.397, 0.319],
    [hem + 0.033, 0.393, 0.316],
    [1.025, 0.347, 0.293],
    [1.17, 0.369, 0.306],
    [1.245, 0.34, 0.28],
    [1.314, 0.235, 0.21],
    [1.36, 0.159, 0.142],
  ]);
  const slipper = loft(
    [
      [-0.094, 0, 0, 0x342633],
      [-0.078, 0.116, 0.176, 0x322331],
      [-0.021, 0.129, 0.203, 0x482f3a],
      [0.02, 0.111, 0.18, 0x482f3a],
      [0.09, 0.091, 0.121, 0x442838],
      [0.105, 0, 0, 0x342633],
    ],
    10,
  );
  const shoe = new T.MeshLambertMaterial({ vertexColors: true });
  const feet = [-1, 1].map((s) => {
    // A continuous sleeve slopes away from the skirt to a narrow wrist.
    const dye = dyes[look.jacket].color;
    const sleeve = surface(
      [
        [0.101, -0.211, dye],
        [0.121, -0.158, dye],
        [0.144, -0.055, dye],
        [0.126, 0.095, dye],
        [0.115, 0.174, dye],
        [0.077, 0.224, dye],
        [0, 0.246, dye],
      ],
      "jacket",
    );
    const trim = jacket?.cuff ?? 0xffefcd;
    const cuff = surface([
      [0, -0.252, trim],
      [0.102, -0.252, trim],
      [0.104, -0.206, trim],
    ]);
    for (const piece of [sleeve, cuff]) {
      piece
        .scale(jacket?.sleeve ?? 1, 1, 1.22)
        .rotateZ(s * 0.39)
        .translate(s * 0.42, 1.078, 0);
    }

    oval(body, skin, s * 0.532, 0.816, 0.046, 0.065, 0.077, 0.069);
    oval(
      body,
      0xfff5de,
      s * 0.084,
      1.16,
      0.292,
      0.036,
      0.154,
      0.032,
    ).rotation.z = -s * 0.72;
    oval(
      body,
      sash,
      0.065 + s * 0.07,
      1.04,
      0.32,
      0.093,
      0.047,
      0.047,
    ).rotation.z = s * 0.24;
    const foot = new T.Mesh(slipper, shoe);
    foot.position.set(s * 0.16, 0.103, 0.065);
    body.add(foot);

    return foot;
  });
  const ornament = addOrnament(look, { body, oval, surface });
  bake();
  body.remove(head, ornament);

  return { body, feet, dispose };
}

function addOrnament(
  look: Appearance,
  {
    body,
    oval,
    surface,
  }: Pick<ReturnType<typeof modelParts>, "body" | "oval" | "surface">,
) {
  // Attach to the tie and follow the slope of the cloth.
  const ornament = new T.Group();
  ornament.position.set(0.2, 1.025, 0.32);
  ornament.rotation.x = look.cut === "skirt" ? -0.27 : 0.12;
  ornament.rotation.z = 0.17;
  body.add(ornament);
  const gold = 0xffbd3e;
  const red = 0xaf243b;
  if (look.ornament !== "none" && look.ornament !== "norigae") {
    oval(
      ornament,
      accents[look[`${look.ornament}Color`]].color,
      0,
      -0.084,
      0,
      0.016,
      0.11,
      0.017,
    );
  }

  switch (look.ornament) {
    case "norigae":
      for (const { tone, x, y, z, rx, ry, angle } of pendant(look.norigae)) {
        oval(
          ornament,
          tone,
          x / 1000,
          -y / 1000,
          z / 1000,
          rx / 1000,
          ry / 1000,
          Math.min(rx, ry, 26) / 1000,
        ).rotation.z = angle;
      }

      break;
    case "pouch":
      oval(
        ornament,
        accents[look.pouchColor].color,
        0,
        -0.29,
        0,
        0.152,
        0.145,
        0.088,
      );
      oval(
        ornament,
        accents[look.pouchColor].color,
        0,
        -0.156,
        0,
        0.1,
        0.063,
        0.06,
      );
      oval(ornament, red, 0, -0.191, 0, 0.117, 0.032, 0.083);
      oval(ornament, gold, 0, -0.29, 0.083, 0.045, 0.055, 0.015);
      break;
    case "jangdo": {
      const wood = accents[look.jangdoColor].color;
      const blade = surface([
        [0, -0.54, gold],
        [0.045, -0.51, gold],
        [0.05, -0.46, wood],
        [0.053, -0.2, wood],
        [0.074, -0.195, gold],
        [0.074, -0.16, gold],
        [0.045, -0.155, 0x213f43],
        [0.045, -0.042, 0x213f43],
        [0, -0.02, gold],
      ]);
      ornament.updateMatrix();
      blade.applyMatrix4(ornament.matrix);
      break;
    }

    case "none":
      break;
  }

  return ornament;
}
