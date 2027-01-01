import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { BufferGeometry } from "three";
import { loft } from "./loft.ts";
import { paint } from "./paint.ts";

const black = 0x242331;
const smoke = 0x494855;
const ivory = 0xfff4de;
const honey = 0xdaac79;
const ink = 0x100f18;

export function chihuahua(face: BufferGeometry, portrait: Uint8Array) {
  const dab = paint(portrait, 96, black);
  face.scale(0.365, 0.319, 0.296).translate(0, 0.802, 0.308);
  const pieces = [
    loft([
      [0.18, 0, 0, smoke],
      [0.23, 0.225, 0.386, smoke],
      [0.36, 0.251, 0.461, black],
      [0.49, 0.225, 0.453, black],
      [0.58, 0.193, 0.377, black],
      [0.71, 0, 0, black, 0, 0.25],
    ]),
    // The bib flares out under the chin.
    loft([
      [0.17, 0, 0, ivory, 0, 0.381],
      [0.29, 0.188, 0.107, ivory, 0, 0.365],
      [0.51, 0.293, 0.178, ivory, 0, 0.321],
      [0.72, 0.23, 0.14, ivory, 0, 0.315],
    ]),
    loft([
      [-0.103, 0, 0, ivory],
      [-0.078, 0.104, 0.061, ivory],
      [0.01, 0.15, 0.093, ivory],
      [0.102, 0, 0, ivory],
    ]).translate(0, 0.729, 0.555),
    loft(
      [
        [-0.048, 0, 0, ink],
        [0.012, 0.068, 0.039, ink],
        [0.049, 0.047, 0.029, ink],
        [0.052, 0, 0, ink],
      ],
      9,
    ).translate(0, 0.769, 0.636),
  ];
  for (const s of [-1, 1]) {
    // Ears fan to the sides with a warm inner fold.
    pieces.push(
      loft(
        [
          [0, 0.14, 0.123, black],
          [0.144, 0.164, 0.09, black],
          [0.325, 0.044, 0.039, smoke],
          [0.37, 0, 0, black],
        ],
        9,
      )
        .rotateZ(-s * 0.69)
        .translate(s * 0.204, 0.901, 0.233),
      loft(
        [
          [0, 0.092, 0.024, 0x755357],
          [0.193, 0, 0, 0xb68b81],
        ],
        7,
      )
        .rotateZ(-s * 0.69)
        .rotateX(-0.32)
        .translate(s * 0.276, 0.966, 0.334),
    );
    // Layer tapered locks along the ruff and ear edges.
    for (let i = 0; i < 3; i++) {
      pieces.push(
        loft(
          [
            [0, 0, 0, i === 0 ? ivory : smoke, s * 0.086],
            [0.185, 0.116, 0.121, i === 0 ? ivory : black],
            [0.394, 0, 0, black, -s * 0.078],
          ],
          8,
        ).translate(
          s * (0.236 + i * 0.05),
          0.328 + i * 0.062,
          0.398 - i * 0.103,
        ),
        loft(
          [
            [0, 0.074, 0.064, black],
            [0.19, 0, 0, smoke],
          ],
          7,
        )
          .rotateZ(-s * (1.84 - i * 0.29))
          .translate(s * 0.31, 0.936 + i * 0.062, 0.229),
      );
    }

    dab(ivory, 0.342 * s, -0.307, 0.489, 0.296, s * 0.33);
    dab(ivory, 0.387 * s, 0.32, 0.226, 0.145, s * 0.19);
    dab(0xbcaa96, 0.43 * s, 0.105, 0.224, 0.251);
    dab(ink, 0.415 * s, 0.114, 0.188, 0.213);
    dab(0xfff9ed, 0.415 * s - 0.044, 0.183, 0.058, 0.068);
  }

  dab(ivory, 0, -0.282, 0.352, 0.385);
  const paw = loft(
    [
      [0, 0, 0, ivory],
      [0.015, 0.077, 0.103, ivory, 0, 0.026],
      [0.082, 0.078, 0.097, ivory, 0, 0.02],
      [0.126, 0.06, 0.071, honey],
      [0.243, 0.08, 0.098, honey],
      [0.375, 0.092, 0.107, black],
    ],
    9,
  );
  // A long plume folds back over the rump.
  const plume = loft(
    [
      [0, 0.052, 0.059, black],
      [0.154, 0.088, 0.099, black, 0, -0.136],
      [0.283, 0.135, 0.178, smoke, 0, -0.148],
      [0.388, 0.137, 0.202, black, 0, -0.072],
      [0.468, 0.106, 0.191, black, 0, 0.051],
      [0.504, 0, 0, smoke, 0, 0.278],
    ],
    11,
  );
  const strands = [plume];
  for (const side of [-1, 1]) {
    strands.push(
      loft(
        [
          [0, 0, 0, smoke, side * 0.203, 0.204],
          [0.18, 0.08, 0.161, black, side * 0.106, 0.012],
          [0.34, 0.067, 0.124, smoke, side * 0.065, -0.096],
          [0.414, 0, 0, black, 0, -0.14],
        ],
        7,
      ),
    );
  }

  const tail = mergeGeometries(strands);
  for (const part of strands) {
    part.dispose();
  }

  return { pieces, paw, tail };
}
