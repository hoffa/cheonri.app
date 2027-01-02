import { jacketFor, skirtFor, wovenTile } from "./hanbok.ts";
import { paintFace } from "./face.ts";
import { portraitSurface } from "./paint.ts";
import * as T from "three";
import { textile } from "./fabric.ts";
import type { Appearance } from "./appearance.ts";

// Two strips and a white texel for unpatterned surfaces share one draw.
const columns = 8;
const width = 16 * columns;
export const faceStart = 65;
export const height = faceStart + 112;

export function faceSurface() {
  return portraitSurface(width, height, faceStart);
}

export function appearanceMap(look: Appearance) {
  const pixels = new Uint8Array(width * height * 4).fill(255);

  function strip(part: "jacket" | "pants" | "skirt", offset: number) {
    const skirt = part === "skirt" ? skirtFor(look) : undefined;
    const cloth = part === "jacket" ? jacketFor(look) : skirt;
    const tile = cloth
      ? wovenTile(cloth)
      : textile(look[part], look[`${part}Pattern`]);
    for (let row = 0; row < 32; row++) {
      const start = (15 - (row % 16)) * 64;
      const line = tile.slice(start, start + 64);
      // Finish decorated skirts with two narrow woven bands.
      if (cloth) {
        if (skirt && row < 2) {
          const c = skirt.facing;
          for (let x = 0; x < 64; x += 4) {
            line.set([c >> 16, (c >> 8) & 255, c & 255, 255], x);
          }
        }
      } else if (part === "skirt" && look.skirtPattern !== "plain" && row < 5) {
        // A narrow embroidered diamond between two threads at the hem.
        for (let x = 0; x < 16; x++) {
          const diamond = Math.abs((x % 8) - 4) + Math.abs(row - 2) === 2;
          if (diamond || row === 0 || row === 4) {
            line.set([255, 209, 125, 255], x * 4);
          }
        }
      } else if (
        part !== "skirt" &&
        row === 1 &&
        look[`${part}Pattern`] !== "plain"
      ) {
        for (let x = 0; x < 64; x += 4) {
          line.set([255, 207, 110, 255], x);
        }
      }

      for (let x = 0; x < width; x += 16) {
        pixels.set(line, 4 * ((row + offset) * width + x));
      }
    }
  }

  strip("jacket", 1);
  strip(look.cut, 33);
  paintFace(look, pixels.subarray(faceStart * width * 4), width);
  const map = new T.DataTexture(pixels, width, height);
  map.colorSpace = T.SRGBColorSpace;
  map.needsUpdate = true;

  return map;
}

export function mapCloth(
  geometry: T.BufferGeometry,
  part: "jacket" | "pants" | "skirt",
) {
  const uv = geometry.getAttribute("uv");
  const offset = part === "jacket" ? 1 : 33;
  const repeats = part === "skirt" ? columns : 4;

  for (let i = 0; i < uv.count; i++) {
    let v = uv.getY(i);
    if (part === "skirt") {
      // Lathe rings are unevenly spaced, especially near the hem.
      v = (geometry.getAttribute("position").getY(i) - 0.19) / 0.804;
    }

    uv.setXY(
      i,
      (uv.getX(i) * repeats) / columns,
      (offset + 0.5 + 31 * v) / height,
    );
    geometry.getAttribute("color").setXYZ(i, 1, 1, 1);
  }
}
