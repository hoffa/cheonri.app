import type { Line } from "../index.ts";
export const placesText = {
  paper: { en: "Paper yard", ko: "한지 공방" },
  eastGate: { en: "East gate", ko: "동쪽 어귀" },
  school: { en: "Seodang", ko: "서당" },
  study: { en: "Study", ko: "사랑방" },
  landing: { en: "Pond bank", ko: "연못가" },
  eastLane: { en: "East lane", ko: "동쪽 길" },
  home: { en: "Home", ko: "집" },
  jars: { en: "Jar terrace", ko: "장독대" },
  tea: { en: "Tea platform", ko: "평상" },
  pond: { en: "Pond", ko: "연못" },
  kiln: { en: "Kiln", ko: "가마" },
  market: { en: "West market", ko: "서쪽 장터" },
  cottage: { en: "Cottage", ko: "초가집" },
} satisfies Record<string, Line>;
