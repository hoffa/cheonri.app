import type { Line } from "../index.ts";
export const fishermanText = {
  closed: {
    en: "I mend my nets at dusk. Come to the pond after six in the morning.",
    ko: "해 질 무렵엔 그물을 손본단다. 아침 여섯 시가 지나면 연못가로 오렴.",
  },
  name: { en: "Dalsu", ko: "달수" },
  caught: {
    en: "A little carp’s caught in the mesh. Hold this end for me?",
    ko: "그물코에 붕어 한 마리가 걸렸구나. 이쪽 좀 잡아 줄래?",
  },
  released: {
    en: "See that flash of gold in the reeds? I think your little friend came back.",
    ko: "갈대 사이로 금빛이 반짝이지? 네가 놓아준 녀석이 돌아왔나 보다.",
  },
  thanks: {
    en: "Thanks for your help with the net. I’ve brought a fresh catch from the river.",
    ko: "그물 풀어 줘서 고맙다. 오늘은 강에서 갓 잡은 놈들을 가져왔단다.",
  },
  untangle: { en: "Help untangle the net", ko: "그물 풀어 드리기" },
  keepOrRelease: {
    en: "There we are. Still kicking! Take it home for supper, or shall we let it swim?",
    ko: "풀렸다. 아직 팔팔하네! 저녁거리로 가져갈 테냐, 놓아줄 테냐?",
  },
  keep: { en: "Take it home", ko: "집에 가져가기" },
  basket: {
    en: "Here, take my basket. Give your mother my regards.",
    ko: "자, 내 바구니에 담아 가렴. 어머니께 안부 전해 드리고.",
  },
  release: { en: "Let it swim away", ko: "물에 놓아주기" },
  reeds: {
    en: "Straight into the reeds! Clever little thing.",
    ko: "곧장 갈대밭으로 숨네! 영리한 녀석.",
  },
  supper: {
    en: "Just enough for the three of us. Fetch me a radish from the garden.",
    ko: "세 식구가 먹기에 딱 좋구나. 텃밭에서 무 하나 뽑아 오렴.",
  },
} satisfies Record<string, Line>;
