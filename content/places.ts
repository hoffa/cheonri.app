import { placesText } from "../locales/story/places.ts";
import type { Place } from "../simulation/story.ts";
import { kiln } from "../layout.ts";
export const places = {
  paper: {
    x: 17,
    z: -1.4,
    facing: 0.1,
    name: placesText.paper,
  },
  eastGate: {
    x: 15,
    z: -1.45,
    facing: 0.3,
    name: placesText.eastGate,
  },
  school: {
    x: 130,
    z: -1.25,
    facing: 0.2,
    name: placesText.school,
  },
  study: { x: 132, z: -1.35, facing: 0.3, name: placesText.study },
  landing: {
    x: 4.8,
    z: 5.6,
    facing: 0.2,
    name: placesText.landing,
  },
  fisherHome: {
    x: 11.8,
    z: 5.35,
    facing: -1.4,
    name: placesText.eastLane,
  },
  home: {
    name: placesText.home,
    x: 1.85,
    z: -1.65,
    facing: -0.65,
  },
  jars: {
    name: placesText.jars,
    x: -3.7,
    z: -1.5,
    facing: -1.99,
  },
  tea: {
    name: placesText.tea,
    x: 5.94,
    z: 2.35,
    facing: 0.86,
  },
  pond: {
    name: placesText.pond,
    x: 0.4,
    z: 5.65,
    facing: 0.3,
  },
  kiln: {
    x: kiln.x + 1.3,
    z: -0.72,
    facing: -3.06,
    name: placesText.kiln,
  },
  fatherHome: {
    x: 4.6,
    z: 0,
    facing: -1.2,
    name: placesText.home,
  },
  stall: {
    name: placesText.market,
    x: -24,
    z: -1.15,
    facing: 0.55,
  },
  cottage: {
    name: placesText.cottage,
    x: -15,
    z: 0,
    facing: -0.6,
  },
} satisfies Record<string, Place>;
