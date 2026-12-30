import { catalogKeys } from "../keys.ts";
import type { Product } from "./catalog.ts";
export const fish = {
  crucian: {
    name: { en: "Crucian carp", ko: "붕어" },
    price: 1,
    receipt: {
      en: "Mind the fine bones. My mother simmered these with radish.",
      ko: "잔가시를 조심해라. 우리 어머니는 무를 넣고 푹 조리셨지.",
    },
  },
  loach: {
    name: { en: "Loach", ko: "미꾸라지" },
    price: 2,
    receipt: {
      en: "A slippery one! Keep the lid on until you get home.",
      ko: "요 녀석 잘도 빠져나가지! 집에 갈 때까지 뚜껑을 꼭 닫아 둬라.",
    },
  },
  carp: {
    name: { en: "Common carp", ko: "잉어" },
    price: 3,
    receipt: {
      en: "I nearly lost a sandal landing this one.",
      ko: "이놈을 건지다가 짚신 한 짝을 잃어버릴 뻔했단다.",
    },
  },
  catfish: {
    name: { en: "Catfish", ko: "메기" },
    price: 4,
    receipt: {
      en: "Found him under the old bridge. Look at those whiskers.",
      ko: "옛 다리 밑에서 잡았지. 저 수염 좀 보렴.",
    },
  },
  mandarin: {
    name: { en: "Mandarin fish", ko: "쏘가리" },
    price: 5,
    receipt: {
      en: "From the rapids upstream. I was there before the sun.",
      ko: "해 뜨기 전에 윗마을 여울까지 가서 잡아 왔단다.",
    },
  },
} satisfies Record<string, Product>;
export const fishIds = catalogKeys(fish);
