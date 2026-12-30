import type { ResidentId } from "./village.ts";
import type { Line } from "../simulation/story.ts";
import type { Memory } from "./catalog.ts";
import { catalogKeys } from "../keys.ts";

type Delivery = {
  from: ResidentId;
  to: ResidentId;
  name: Line;
  pay: number;
  completed: Memory;
  accept: Line;
  received: Line;
};
export const deliveries = {
  paper: {
    from: "printer",
    to: "teacher",
    name: { en: "Mulberry paper", ko: "한지" },
    pay: 5,
    completed: "paperPaid",
    accept: {
      en: "Keep these sheets dry. Take the pine road east over the red bridge to Teacher Yun.",
      ko: "한지가 젖지 않게 조심해. 동쪽 솔숲 길로 가서 붉은 다리를 건너 윤 훈장님께 전해 줘.",
    },
    received: {
      en: "Smooth enough for a child’s first brushstrokes. Here are five coins for the walk.",
      ko: "아이들 첫 붓글씨에 딱 좋은 종이구나. 수고비로 다섯 문 받거라.",
    },
  },
  letter: {
    from: "teacher",
    to: "printer",
    name: { en: "Practice sheets", ko: "습자지" },
    pay: 3,
    completed: "letterPaid",
    accept: {
      en: "My youngest pupil wrote her own name today. Take these pages back to her sister Yeon.",
      ko: "막내 제자가 오늘 제 이름을 썼단다. 언니 연이에게 이 글씨를 전해 다오.",
    },
    received: {
      en: "She wrote our names side by side! Three coins for you. I’ll hang this by my window.",
      ko: "우리 자매 이름을 나란히 썼네! 여기 세 문이야. 창가에 걸어 둬야겠다.",
    },
  },
} as const satisfies Record<string, Delivery>;
export type Parcel = keyof typeof deliveries;
export const parcels = catalogKeys(deliveries);
