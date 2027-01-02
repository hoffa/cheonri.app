import type { Line } from "../index.ts";
export const fishText = {
  crucian: { en: "Crucian carp", ko: "붕어" },
  crucianReceipt: {
    en: "Mind the fine bones. My mother simmered these with radish.",
    ko: "잔가시를 조심해라. 우리 어머니는 무를 넣고 푹 조리셨지.",
  },
  loach: { en: "Loach", ko: "미꾸라지" },
  loachReceipt: {
    en: "A slippery one! Keep the lid on until you get home.",
    ko: "요 녀석 잘도 빠져나가지! 집에 갈 때까지 뚜껑을 꼭 닫아 둬라.",
  },
  carp: { en: "Common carp", ko: "잉어" },
  carpReceipt: {
    en: "I nearly lost a sandal landing this one.",
    ko: "이놈을 건지다가 짚신 한 짝을 잃어버릴 뻔했단다.",
  },
  catfish: { en: "Catfish", ko: "메기" },
  catfishReceipt: {
    en: "Found him under the old bridge. Look at those whiskers.",
    ko: "옛 다리 밑에서 잡았지. 저 수염 좀 보렴.",
  },
  mandarin: { en: "Mandarin fish", ko: "쏘가리" },
  mandarinReceipt: {
    en: "From the rapids upstream. I was there before the sun.",
    ko: "해 뜨기 전에 윗마을 여울까지 가서 잡아 왔단다.",
  },
} satisfies Record<string, Line>;
