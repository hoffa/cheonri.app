import type { Line } from "../simulation/story.ts";
import { type Workshop } from "../simulation/workshop.ts";
import { quality } from "../simulation/pottery.ts";
export const words = {
  invitation: {
    en: "Does Father need a hand?",
    ko: "아버지 일 좀 도와드릴까요?",
  },
  directions: {
    en: "He set aside a lump of clay for you. Follow the path east past the plum tree. He’s at the kiln from six until seven in the evening.",
    ko: "네 몫으로 흙을 떼어 두셨단다. 매화나무 지나 동쪽으로 가 보렴. 아침 여섯 시부터 저녁 일곱 시까지 가마에 계셔.",
  },
  wheel: { en: "Shape a bowl", ko: "그릇 빚기" },
  rest: { en: "Sleep until morning", ko: "아침까지 자기" },
  gift: { en: "Give my bowl to Mother", ko: "어머니께 그릇 드리기" },
  display: {
    en: "I’ll put it on the little table outside our door. Every time we come home we’ll see it.",
    ko: "문 앞 소반에 올려둘게. 집에 올 때마다 볼 수 있게.",
  },
  memory: {
    en: "Look, a sparrow on the rim of your bowl. I think it likes it too.",
    ko: "저기 네 그릇에 참새가 앉았네. 저 녀석도 마음에 드나 봐.",
  },
  progress: {
    en: "I swept up around the wheel this morning. Your first bowl left a little circle in the dust. Shall we make another?",
    ko: "아침에 물레 옆을 쓰는데 네 첫 그릇 자국이 동그랗게 남아 있더라. 또 하나 빚어 볼까?",
  },
  sold: {
    en: "I’ll take it to market with mine. Here’s your share.",
    ko: "내 그릇이랑 같이 장에 내다 팔마. 자, 네 몫이다.",
  },
  glazed: {
    en: "See how the glaze pools like jade at the foot? Mother loves that green.",
    ko: "굽에 비취빛 유약이 고인 것 보이지? 네 어머니가 좋아하는 빛깔이란다.",
  },
  keep: { en: "Keep my bowl", ko: "그릇 간직하기" },
  finish: {
    en: "It’s cool enough to hold. You can keep it, sell it here or take it to Mother.",
    ko: "이제 손으로 잡아도 되겠구나. 간직해도 좋고, 여기서 팔거나 어머니께 드려도 좋단다.",
  },
  repeat: {
    en: "Another one for the shelf? You can carry it or I can take it to market.",
    ko: "또 한 점 완성했구나. 네가 가져가도 좋고 내가 장에 내다 팔아도 좋다.",
  },
  again: {
    en: "The wall folded in. Wet your hands and try again.",
    ko: "옆면이 주저앉았네. 손에 물을 묻히고 다시 해 보자.",
  },
  lesson: {
    en: "Press as the marker crosses the jade band. The red ends will collapse the clay.",
    ko: "표시가 옥색 띠를 지날 때 누르세요. 양끝 붉은 곳에서는 흙이 무너져요.",
  },
  foot: { en: "Set the foot", ko: "굽 잡기" },
  belly: { en: "Round the sides", ko: "몸통 빚기" },
  rim: { en: "Finish the rim", ko: "입술 다듬기" },
} satisfies Record<string, Line>;
export function bowlLabel(state: Workshop): Line {
  const bowl = state.carried;
  if (!bowl) {
    return { en: "", ko: "" };
  }
  const score = String(quality(bowl.profile)) + "/100";
  return {
    en: (bowl.glazed ? "Jade bowl" : "Clay bowl") + " · " + score,
    ko: (bowl.glazed ? "비취빛 그릇" : "토기") + " · " + score,
  };
}
