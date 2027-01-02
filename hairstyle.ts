import type { Group } from "three";
import type { modelParts } from "./model-parts.ts";
import { exposedScalp, tones, type Appearance } from "./appearance.ts";
import { hairColors } from "./layers.ts";
import { hairOrnament, winterCap } from "./headwear.ts";

export function hairstyle(
  look: Appearance,
  head: Group,
  sash: number,
  {
    oval,
    surface,
    body,
  }: Pick<ReturnType<typeof modelParts>, "oval" | "surface" | "body">,
) {
  const hair = hairColors[look.hairColor];
  const skin = tones[look.skin].color;
  const receding = exposedScalp(look.hair);
  const knot = look.hair === "sangtu" || look.hair === "band";
  if (!receding) {
    oval(head, hair, 0, 0.068, -0.09, 0.536, 0.495, 0.46);
  }
  if (look.hat === "jobawi" || look.hat === "ayam") {
    winterCap(look.hat, head, { oval, surface });
  } else if (look.hat === "cloth") {
    surface([
      [0.575, 0.127, 0xcabc9e],
      [0.584, 0.158, 0xe6dbc2],
      [0.562, 0.311, 0xf8eed6],
      [0.53, 0.342, 0xd1c2a8],
      [0.451, 0.463, 0xeee4ce],
      [0.305, 0.554, 0xf8eed6],
      [0, 0.596, 0xe4d4b8],
    ])
      .translate(0, 0, -0.054)
      .rotateX(head.rotation.x)
      .translate(0, head.position.y, 0);
    for (const s of [-1, 1]) {
      oval(
        head,
        0xf6ead3,
        s * 0.104,
        0.095,
        -0.598,
        0.083,
        0.24,
        0.058,
        false,
      ).rotation.z = s * 0.45;
    }

    oval(head, 0xdac6a3, 0, 0.209, -0.591, 0.133, 0.11, 0.094);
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
  } else if (knot) {
    oval(head, hair, 0, 0.6, -0.13, 0.145, 0.21, 0.143);
    if (look.hair === "band") {
      surface([
        [0.539, 0.113, 0x302936],
        [0.544, 0.145, 0x161523],
        [0.552, 0.313, 0x231d2b],
        [0.531, 0.328, 0x50434a],
        [0.459, 0.347, 0x302936],
      ])
        .translate(0, 0, -0.024)
        .rotateX(head.rotation.x)
        .translate(0, head.position.y, 0);
    }

    oval(head, 0x534039, 0, 0.55, -0.14, 0.165, 0.05, 0.16);
  } else if (look.hair === "jjok") {
    oval(head, hair, 0, -0.163, -0.478, 0.248, 0.184, 0.169);
    oval(head, hair, 0, -0.163, -0.591, 0.161, 0.129, 0.092, false);
  } else if (look.hair === "braid") {
    for (let i = 0; i < 7; i++) {
      const width = 0.138 - i * 0.008;
      oval(
        body,
        hair,
        i % 2 === 0 ? 0.038 : -0.038,
        1.39 - i * 0.094,
        -0.485,
        width,
        0.105,
        width * 0.82,
        false,
      ).rotation.z = i % 2 === 0 ? 0.44 : -0.44;
    }

    oval(body, 0x9a3037, 0, 0.78, -0.489, 0.102, 0.044, 0.096, false);
  } else if (look.hair === "tied") {
    oval(head, hair, 0, -0.086, -0.608, 0.151, 0.266, 0.133, false).rotation.x =
      0.35;
    oval(head, 0x665042, 0, 0.036, -0.562, 0.164, 0.05, 0.117, false);
  } else if (look.hair === "swept") {
    oval(head, hair, -0.105, 0.335, 0.239, 0.413, 0.158, 0.202).rotation.z =
      0.31;
    oval(
      head,
      hair,
      0.325,
      0.283,
      0.214,
      0.213,
      0.129,
      0.166,
      false,
    ).rotation.z = -0.67;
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
    if (receding) {
      oval(head, skin, s * 0.472, -0.103, 0.071, 0.077, 0.089, 0.086);
      continue;
    } else if (knot && look.hat !== "cloth") {
      oval(
        head,
        look.hairColor === "ink" ? 0x35303b : hair,
        s * 0.222,
        0.242,
        0.276,
        0.29,
        0.094,
        0.131,
      ).rotation.z = -s * 0.055;
    } else if (look.hat !== "cloth" && look.hair !== "swept") {
      oval(head, hair, s * 0.232, 0.278, 0.258, 0.313, 0.161, 0.18).rotation.z =
        -s * 0.38;
    }

    oval(head, hair, s * 0.443, 0.049, 0.11, 0.075, 0.207, 0.16);

    oval(head, skin, s * 0.466, -0.104, 0.093, 0.083, 0.092, 0.09);
  }

  hairOrnament(look, head, body, oval);
}
