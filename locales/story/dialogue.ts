import type { Line } from "../index.ts";
export const dialogueText = {
  fishDinner: {
    en: "The fish is ready. Your father says the radish soaked up the best of the broth.",
    ko: "생선조림 다 됐다. 네 아버지는 국물이 쏙 밴 무가 제일 맛있으시대.",
  },
  askWork: {
    en: "Who needs help on the road?",
    ko: "심부름할 곳이 있을까요?",
  },
  workHint: {
    en: "Yeon makes paper just east of the kiln. She pays for sorting it or carrying it across the river.",
    ko: "가마 동쪽에서 연이가 한지를 뜬단다. 종이를 고르거나 강 건너로 전해 주면 품삯을 줄 게야.",
  },
} satisfies Record<string, Line>;
