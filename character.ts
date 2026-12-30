import * as T from "three";
import { modelParts } from "./model-parts.ts";
import {
  accents,
  cheeks,
  lips,
  dyes,
  initialLook,
  tones,
  type Appearance,
} from "./appearance.ts";

export function walker(look: Appearance = initialLook) {
  const { body, oval, cloth, surface, smallSphere, bake, dispose } =
    modelParts(look);
  const head = new T.Group();
  body.add(head);
  head.position.y = 1.68;
  // Let the face catch the elevated camera while keeping the bun behind it.
  head.rotation.x = -0.32;
  const hair = 0x241d2b;
  const skin = tones[look.skin].color;

  const bottom = dyes[look[look.cut]];
  const sash = look.cut === "skirt" ? bottom.color : 0xae3944;
  oval(head, hair, 0, 0.068, -0.09, 0.536, 0.495, 0.46);
  oval(head, skin, 0, -0.025, 0.075, 0.492, 0.423, 0.412);
  if (look.hat !== "none") {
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
  addFace(look, head, oval);
  if (look.pin !== "none") {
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
  if (look.cut === "skirt") {
    // Flared skirt with a narrow woven border, in one draw.
    const dye = bottom.color;
    const border = look.skirt === "hemp" ? dye : 0xffcc84;
    surface(
      [
        [0.55, 0.19, dye],
        [0.56, 0.23, border],
        [0.557, 0.25, border],
        [0.55, 0.29, dye],
        [0.48, 0.62, dye],
        [0.29, 0.994, dye],
      ],
      "skirt",
    );
  } else {
    for (const side of [-1, 1]) {
      cloth("pants", side * 0.18, 0.59, 0, 0.21, 0.42, 0.234);
      oval(body, bottom.color, side * 0.17, 0.235, 0, 0.144, 0.092, 0.155);
    }
    cloth("jacket", 0, 0.92, 0, 0.4, 0.208, 0.316);
  }
  oval(body, sash, 0.12, 0.884, 0.365, 0.039, 0.181, 0.023).rotation.z = 0.25;
  oval(body, sash, 0.046, 0.926, 0.352, 0.038, 0.125, 0.023).rotation.x = -0.17;
  cloth("jacket", 0, 1.119, 0, 0.38, 0.284, 0.305);
  const shoe = new T.MeshLambertMaterial({ color: 0x39272a });
  const feet = [-1, 1].map((s) => {
    // A continuous sleeve slopes away from the skirt to a narrow wrist.
    const dye = dyes[look.jacket].color;
    const sleeve = surface(
      [
        [0.101, -0.211, dye],
        [0.113, -0.16, dye],
        [0.126, 0.095, dye],
        [0.115, 0.174, dye],
        [0.077, 0.224, dye],
        [0, 0.246, dye],
      ],
      "jacket",
    );
    const cuff = surface([
      [0, -0.252, 0xffefcd],
      [0.102, -0.252, 0xffefcd],
      [0.104, -0.206, 0xffefcd],
    ]);
    for (const piece of [sleeve, cuff]) {
      piece
        .scale(1, 1, 1.22)
        .rotateZ(s * 0.39)
        .translate(s * 0.42, 1.078, 0);
    }
    oval(body, skin, s * 0.532, 0.816, 0.046, 0.072, 0.082, 0.081);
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
    const foot = new T.Mesh(smallSphere, shoe);
    foot.scale.set(0.132, 0.105, 0.19);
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
  if (look.ornament !== "none") {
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
      oval(ornament, gold, 0, -0.181, 0, 0.087, 0.099, 0.04);
      oval(ornament, 0x16bfb3, 0, -0.181, 0.028, 0.066, 0.076, 0.032);
      oval(ornament, red, 0, -0.291, 0, 0.045, 0.044, 0.044);
      for (const side of [-1, 0, 1]) {
        oval(
          ornament,
          accents[look.norigaeColor].color,
          side * 0.037,
          -0.425,
          0,
          0.025,
          0.131,
          0.029,
        ).rotation.z = side * 0.16;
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

function addFace(
  look: Appearance,
  head: T.Group,
  oval: ReturnType<typeof modelParts>["oval"],
) {
  const ink = 0x241d2b;
  for (const s of [-1, 1]) {
    const x = s * 0.184;
    switch (look.eyes) {
      case "round":
        oval(head, ink, x, -0.042, 0.451, 0.056, 0.086, 0.043, true);
        break;
      case "soft":
      case "almond":
        oval(head, ink, x, -0.044, 0.453, 0.076, 0.048, 0.04, true).rotation.z =
          s * (look.eyes === "soft" ? -0.19 : 0.19);
        break;
      case "happy":
        for (const side of [-1, 1]) {
          oval(
            head,
            ink,
            x + side * 0.032,
            -0.044,
            0.461 - side * s * 0.012,
            0.052,
            0.017,
            0.019,
          ).rotation.z = -side * 0.54;
        }
        break;
    }
    if (look.brows === "straight") {
      oval(head, 0x563335, x, 0.083, 0.443, 0.082, 0.019, 0.019).rotation.y =
        s * 0.37;
    } else if (look.brows === "arched") {
      for (const side of [-1, 1]) {
        oval(
          head,
          0x563335,
          x + side * 0.036,
          0.085,
          0.445 - side * s * 0.014,
          0.051,
          0.014,
          0.018,
        ).rotation.z = -side * 0.31;
      }
    }
    const cheek = cheeks[look.cheeks];
    if (cheek !== null) {
      const dot = look.cheeks === "yeonji";
      oval(
        head,
        cheek,
        s * 0.299,
        -0.137,
        0.385,
        dot ? 0.048 : 0.077,
        dot ? 0.048 : 0.039,
        0.032,
      ).rotation.y = s * 0.68;
    }
  }
  const tint = lips[look.lips];
  if (tint === null) {
    oval(head, 0x8d4743, 0, -0.174, 0.461, 0.054, 0.023, 0.014);
  } else {
    oval(head, tint, 0, -0.181, 0.462, 0.064, 0.033, 0.019);
    for (const s of [-1, 1]) {
      oval(head, tint, s * 0.027, -0.163, 0.462, 0.041, 0.021, 0.017);
    }
  }
}
