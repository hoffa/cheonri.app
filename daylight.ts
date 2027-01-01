import { Color, type DirectionalLight, type HemisphereLight } from "three";
import { minutesPerDay } from "./simulation/story.ts";

function light(
  hour: number,
  direct: number,
  sky: number,
  soil: number,
  tint: number,
) {
  return {
    minute: hour * 60,
    direct: new Color(direct),
    sky: new Color(sky),
    soil: new Color(soil),
    tint: new Color(tint),
  };
}

const night = light(0, 0x566da4, 0x92aaed, 0x765b98, 0x6f82ba);
const keys = [
  night,
  { ...night, minute: 5 * 60 },
  light(6, 0xff9055, 0xffcad1, 0xc99295, 0xffc2ab),
  light(8, 0xffebca, 0xfff6e8, 0xffcec2, 0xffffff),
  light(16, 0xffebca, 0xfff6e8, 0xffcec2, 0xffffff),
  light(18, 0xff7d39, 0xffb082, 0xd5827f, 0xffb188),
  light(19, 0x9e607e, 0xc099cd, 0x985982, 0xb590ae),
  { ...night, minute: 20 * 60 },
];
// Interpolate existing light and unlit ground colors once per game minute.
export function daylight(
  sun: DirectionalLight,
  sky: HemisphereLight,
  ground: Color,
  path: Color,
  shadow: Color,
) {
  let last = -1;
  let snow = false;
  let warm = false;

  return (minutes: number, winter: boolean, dining = false) => {
    const now = Math.floor(minutes % minutesPerDay);
    if (last === now && snow === winter && warm === dining) {
      return;
    }

    last = now;
    snow = winter;
    warm = dining;
    let a = night;
    let b = night;
    for (const key of keys) {
      if (key.minute > now) {
        b = key;
        break;
      }

      a = key;
    }

    const t =
      b.minute > a.minute ? (now - a.minute) / (b.minute - a.minute) : 0;
    sun.color.lerpColors(a.direct, b.direct, t);
    sky.color.lerpColors(a.sky, b.sky, t);
    sky.groundColor.lerpColors(a.soil, b.soil, t);
    ground.lerpColors(a.tint, b.tint, t);
    if (dining) {
      sun.color.set(0xffaa5f);
      sky.color.set(0xffdbac);
      sky.groundColor.set(0xc27954);
    }

    path.copy(ground);
    shadow.set(winter ? 0x495578 : 0x413047).multiply(ground);
  };
}
