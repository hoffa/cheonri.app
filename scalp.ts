import * as T from "three";
import { exposedScalp, tones, type Appearance } from "./appearance.ts";
import { hairColors } from "./layers.ts";
import { faceSurface } from "./appearance-map.ts";

function hairCoverage(
  style: Appearance["hair"],
  x: number,
  y: number,
  z: number,
) {
  if (style === "shaved") {
    return 0;
  }
  if (style === "crop") {
    const fringe = y - 0.58 + 0.28 * Math.abs(x);

    return T.MathUtils.smoothstep(
      Math.max(fringe, Math.min(0.16 - z, y + 0.55)),
      -0.04,
      0.03,
    );
  }

  const aboveEar = Math.min(0.36 - Math.abs(y), Math.abs(x) - 0.87, 0.24 - z);
  const back = Math.min(0.36 - y, -0.19 - z, y + 0.55);

  return T.MathUtils.smoothstep(Math.max(back, aboveEar), -0.03, 0.045);
}

// A single continuous shell for skin and very short hair. Outside the painted
// features the face map is plain skin. Tint the scalp there, without adding
// another sphere or a seam along the hairline.
export function headSurface(look: Appearance) {
  const head = faceSurface();
  if (!exposedScalp(look.hair)) {
    return head.scale(0.492, 0.423, 0.412).translate(0, -0.025, 0.075);
  }

  const points = head.getAttribute("position");
  const colors = head.getAttribute("color");
  const hair = new T.Color(hairColors[look.hairColor]);
  const skin = new T.Color(tones[look.skin].color);
  for (let i = 0; i < points.count; i++) {
    const cover = hairCoverage(
      look.hair,
      points.getX(i),
      points.getY(i),
      points.getZ(i),
    );

    colors.setXYZ(
      i,
      1 + cover * (hair.r / skin.r - 1),
      1 + cover * (hair.g / skin.g - 1),
      1 + cover * (hair.b / skin.b - 1),
    );
  }

  return head.scale(0.512, 0.471, 0.49).translate(0, 0.015, -0.003);
}
