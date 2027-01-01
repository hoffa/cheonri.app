import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { Appearance } from "./appearance.ts";
import { chihuahua } from "./chihuahua.ts";
import { loft } from "./loft.ts";
import { paint, portraitSurface } from "./paint.ts";

export function coat(id: Appearance["pet"]) {
  const pixels = new Uint8Array(96 * 97 * 4).fill(255);
  const portrait = pixels.subarray(96 * 4);
  const face = portraitSurface(96, 97, 1);
  const { pieces, paw, tail } =
    id === "chihuahua"
      ? chihuahua(face, portrait)
      : villageCoat(id, face, portrait);
  for (const part of [...pieces, paw, tail]) {
    part.getAttribute("uv").array.fill(0);
  }

  pieces.push(face);
  const torso = mergeGeometries(pieces);
  for (const part of pieces) {
    part.dispose();
  }

  const map = new T.DataTexture(pixels, 96, 97);
  map.colorSpace = T.SRGBColorSpace;
  map.needsUpdate = true;

  return { torso, tail, paw, map };
}

function villageCoat(
  id: Exclude<Appearance["pet"], "chihuahua">,
  face: T.BufferGeometry,
  portrait: Uint8Array,
) {
  const cat = id === "tabby";
  const dark = id === "black";
  const base = { tabby: 0xed9349, black: 0x383442, cream: 0xffe4b0 }[id];
  const tip = { tabby: 0xac502b, black: 0x211e2d, cream: 0xd39358 }[id];
  const light = dark ? 0x777080 : 0xfff6dc;
  const ink = 0x241d2b;
  const dab = paint(portrait, 96, base);
  const pieces: T.BufferGeometry[] = [];
  const width = cat ? 0.205 : 0.255;
  const body = loft([
    [0.2, 0, 0, light],
    [0.23, width * 0.75, 0.33, light],
    [0.35, width, 0.46, base],
    [0.49, width, 0.455, base],
    [0.57, width * 0.86, 0.39, base, 0, 0.03],
    [0.64, width * 0.6, 0.21, base, 0, 0.2],
    [0.75, 0, 0, base, 0, 0.26],
  ]);
  pieces.push(body);
  if (cat) {
    for (let i = -1; i <= 1; i++) {
      dab(tip, 0.21 * i, 0.76, 0.055, 0.285, 0.12 * i);
    }

    for (let i = 0; i < 3; i++) {
      pieces.push(
        loft(
          [
            [0, 0, 0, tip],
            [0.05, 0.18, 0.03, tip],
            [0.09, 0.11, 0.02, tip],
            [0.11, 0, 0, tip],
          ],
          8,
        ).translate(0, 0.49, -0.25 + i * 0.132),
      );
    }
  } else {
    pieces.push(
      loft(
        [
          [0.54, 0.231, 0.22, 0x982c38],
          [0.605, 0.23, 0.21, 0xe4543e],
        ],
        14,
      ).translate(0, 0, 0.224),
    );
    const muzzle = loft([
      [-0.1, 0, 0, light],
      [-0.06, 0.137, 0.092, light],
      [0.03, 0.165, 0.103, light],
      [0.106, 0.075, 0.05, light],
      [0.114, 0, 0, light],
    ]).translate(0, 0.715, 0.566);
    pieces.push(
      muzzle,
      loft(
        [
          [-0.04, 0, 0, ink],
          [0.009, 0.065, 0.038, ink],
          [0.04, 0.046, 0.024, ink],
          [0.043, 0, 0, ink],
        ],
        8,
      ).translate(0, 0.784, 0.65),
      loft(
        [
          [-0.056, 0, 0, 0xea6e75],
          [-0.031, 0.04, 0.018, 0xea6e75],
          [0.04, 0.043, 0.018, 0xe65463],
        ],
        8,
      ).translate(0, 0.65, 0.634),
    );
  }

  for (const s of [-1, 1]) {
    if (cat) {
      const ear = loft(
        [
          [0, 0.15, 0.114, base],
          [0.1, 0.117, 0.078, base],
          [0.26, 0.019, 0.016, tip],
          [0.28, 0, 0, tip],
        ],
        8,
      );
      pieces.push(ear.rotateZ(-s * 0.28).translate(s * 0.202, 0.895, 0.275));
      pieces.push(
        loft(
          [
            [0, 0.075, 0.014, 0xfbaf94],
            [0.139, 0, 0, 0xe58076],
          ],
          6,
        )
          .rotateZ(-s * 0.28)
          .rotateX(-0.32)
          .translate(s * 0.22, 0.961, 0.376),
      );
      dab(light, 0.19 * s, -0.19, 0.31, 0.295);
      for (const y of [-0.075, 0.119]) {
        dab(tip, s * 0.78, y, 0.156, 0.049, s * 0.18);
      }
    } else {
      pieces.push(
        loft(
          [
            [0, 0, 0, tip],
            [0.073, 0.115, 0.108, tip],
            [0.275, 0.131, 0.161, tip],
            [0.433, 0.087, 0.1, tip],
            [0.48, 0, 0, tip],
          ],
          9,
        )
          .rotateZ(s * 0.27)
          .translate(s * 0.412, 0.527, 0.216),
      );
      for (const side of [-1, 1]) {
        pieces.push(
          loft(
            [
              [0, 0, 0, base],
              [0.144, 0.104, 0.076, base],
              [0.246, 0, 0, base],
            ],
            7,
          )
            .rotateZ(s * 0.49)
            .translate(s * (0.33 + 0.047 * side), 0.5 + 0.04 * side, 0.422),
        );
      }

      pieces.push(
        loft(
          [
            [0, 0, 0, base],
            [0.087, 0.12, 0.054, light],
            [0.179, 0.091, 0.091, base],
            [0.23, 0, 0, base],
          ],
          9,
        )
          .rotateZ(s * 0.81)
          .translate(0.227 * s, 0.926, 0.46),
      );
    }

    const x = 0.41 * s;
    if (dark) {
      dab(light, x, 0.236, 0.147, 0.216);
    }

    dab(dark ? 0x100f18 : ink, x, 0.219, 0.119, 0.184);
    dab(0xfff8d9, x - 0.032, 0.279, 0.036, 0.048);
  }

  if (cat) {
    dab(0xb35247, 0, -0.048, 0.097, 0.067);
  }

  face
    .scale(cat ? 0.346 : 0.356, cat ? 0.281 : 0.31, 0.298)
    .translate(0, 0.786, 0.314);
  const paw = loft(
    [
      [0, 0, 0, light],
      [0.012, 0.078, 0.095, light, 0, 0.022],
      [0.072, 0.09, 0.104, light, 0, 0.018],
      [0.108, 0.072, 0.077, light],
      [0.137, 0.073, 0.077, base],
      [0.33, 0.11, 0.129, base],
      [0.456, 0, 0, base],
    ],
    9,
  );
  if (cat) {
    paw.scale(0.77, 1, 0.78);
  }

  const tail = cat
    ? loft(
        [
          [0, 0.054, 0.058, base],
          [0.22, 0.06, 0.06, base, 0.034, -0.096],
          [0.45, 0.05, 0.052, tip, 0.091, -0.097],
          [0.55, 0.05, 0.05, base, 0.067, -0.096],
          [0.68, 0.044, 0.046, tip, -0.014, -0.062],
          [0.71, 0, 0, tip, -0.039, -0.05],
        ],
        8,
      )
    : loft(
        [
          [0, 0.067, 0.062, base],
          [0.145, 0.091, 0.118, base, 0, -0.093],
          [0.31, 0.112, 0.165, base, 0, -0.082],
          [0.398, 0.109, 0.185, light, 0, 0.022],
          [0.478, 0.062, 0.136, light, 0, 0.073],
          [0.511, 0, 0, light, 0, 0.09],
        ],
        10,
      );

  return { pieces, paw, tail };
}
