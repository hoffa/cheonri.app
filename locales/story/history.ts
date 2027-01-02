import type { Line } from "../index.ts";
export const historyText = {
  jars: { en: "Jangdokdae", ko: "장독대" },
  daily: { en: "Household life", ko: "살림살이" },
  academy: {
    en: "Encyclopedia of Korean Culture",
    ko: "한국민족문화대백과사전",
  },
  mortar: { en: "Wooden mortar", ko: "나무 절구" },
  pounding: {
    en: "A family could hollow out a log to make a mortar. They used a long pestle to pound grain inside it.",
    ko: "통나무 속을 파서 절구를 만들었어요. 구멍에 곡식을 넣고 긴 절굿공이로 찧었지요.",
  },
  contents: {
    en: "A raised stone platform helped water drain away from jars of soybean paste and soy sauce.",
    ko: "물이 잘 빠지도록 돌로 단을 쌓고 그 위에 된장과 간장을 담은 독을 올렸어요.",
  },
} satisfies Record<string, Line>;
