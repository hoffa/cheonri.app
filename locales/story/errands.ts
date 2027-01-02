import type { Line } from "../index.ts";
export const errandsText = {
  paper: { en: "Mulberry paper", ko: "한지" },
  paperAccept: {
    en: "Keep these sheets dry. Take the pine road east over the red bridge to Teacher Yun.",
    ko: "한지가 젖지 않게 조심해. 동쪽 솔숲 길로 가서 붉은 다리를 건너 윤 훈장님께 전해 줘.",
  },
  paperReceived: {
    en: "Smooth enough for a child’s first brushstrokes. Here are five coins for the walk.",
    ko: "아이들 첫 붓글씨에 딱 좋은 종이구나. 수고비로 다섯 문 받거라.",
  },
  practice: { en: "Practice sheets", ko: "습자지" },
  practiceAccept: {
    en: "My youngest pupil wrote her own name today. Take these pages back to her sister Yeon.",
    ko: "막내 제자가 오늘 제 이름을 썼단다. 언니 연이에게 이 글씨를 전해 다오.",
  },
  practiceReceived: {
    en: "She wrote our names side by side! Three coins for you. I’ll hang this by my window.",
    ko: "우리 자매 이름을 나란히 썼네! 여기 세 문이야. 창가에 걸어 둬야겠다.",
  },
} satisfies Record<string, Line>;
