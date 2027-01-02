import type { Line } from "../index.ts";
export const catalogText = {
  yakgwaReceipt: {
    en: "I tucked a little extra honey in the folds. Take it home to Mother.",
    ko: "꿀을 조금 더 발라 싸 드렸어요. 어머니께 가져다드리세요.",
  },
  teaReceipt: {
    en: "Steep it until the water turns gold. There’s enough for all three of you.",
    ko: "금빛이 돌 때까지 우려내세요. 세 식구가 마시기에 넉넉할 거예요.",
  },
  yakgwa: { en: "Yakgwa", ko: "약과" },
  tea: { en: "Barley tea", ko: "보리차" },
} satisfies Record<string, Line>;
