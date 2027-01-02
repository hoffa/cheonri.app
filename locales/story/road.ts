import type { Line } from "../index.ts";
export const roadText = {
  paperTalk: {
    en: "My little sister is learning to write across the river. I make her paper here.",
    ko: "동생이 강 건너 서당에서 글을 배워. 종이는 내가 여기서 떠 주지.",
  },
  schoolTalk: {
    en: "Can you hear them reading? Even the sparrows know those verses by now.",
    ko: "글 읽는 소리 들리니? 이젠 참새들도 다 외웠겠구나.",
  },
  printer: { en: "Yeon", ko: "연이" },
  teacher: { en: "Yun", ko: "윤 훈장" },
  askTeach: { en: "What do you teach?", ko: "무얼 가르치세요?" },
  answerTeach: {
    en: "We begin with the Thousand Character Classic. A thousand different characters, in lines of four.",
    ko: "천자문부터 읽는단다. 서로 다른 천 글자를 넉 자씩 엮었지.",
  },
  sorted: {
    en: "Hold a sheet up to the light and see the long fibres? The even ones are for the school.",
    ko: "햇빛에 비추면 긴 섬유가 보이지? 결이 고른 건 서당에 보낼 거야.",
  },
} satisfies Record<string, Line>;
