import type { Place } from "../simulation/story.ts";
import { kiln } from "../layout.ts";
export const places = {
  paper: {
    x: 17,
    z: -1.4,
    facing: 0.1,
    name: { en: "Paper yard", ko: "한지 공방" },
  },
  eastGate: {
    x: 15,
    z: -1.45,
    facing: 0.3,
    name: { en: "East gate", ko: "동쪽 어귀" },
  },
  school: {
    x: 130,
    z: -1.25,
    facing: 0.2,
    name: { en: "Seodang", ko: "서당" },
  },
  study: { x: 132, z: -1.35, facing: 0.3, name: { en: "Study", ko: "사랑방" } },
  landing: {
    x: 4.8,
    z: 5.6,
    facing: 0.2,
    name: { en: "Pond bank", ko: "연못가" },
  },
  fisherHome: {
    x: 11.8,
    z: 5.35,
    facing: -1.4,
    name: { en: "East lane", ko: "동쪽 길" },
  },
  home: {
    name: { en: "Home", ko: "집" },
    x: 1.85,
    z: -1.65,
    facing: -0.65,
  },
  jars: {
    name: { en: "Jar terrace", ko: "장독대" },
    x: -3.7,
    z: -1.5,
    facing: -1.99,
  },
  tea: {
    name: { en: "Tea platform", ko: "평상" },
    x: 5.94,
    z: 2.35,
    facing: 0.86,
  },
  pond: {
    name: { en: "Pond", ko: "연못" },
    x: 0.4,
    z: 5.65,
    facing: 0.3,
  },
  kiln: {
    x: kiln.x + 1.3,
    z: -0.72,
    facing: -3.06,
    name: { en: "Kiln", ko: "가마" },
  },
  fatherHome: {
    x: 4.6,
    z: 0,
    facing: -1.2,
    name: { en: "Home", ko: "집" },
  },
  stall: {
    name: { en: "West market", ko: "서쪽 장터" },
    x: -24,
    z: -1.15,
    facing: 0.55,
  },
  cottage: {
    name: { en: "Cottage", ko: "초가집" },
    x: -15,
    z: 0,
    facing: -0.6,
  },
} satisfies Record<string, Place>;
