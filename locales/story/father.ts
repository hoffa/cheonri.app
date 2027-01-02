import type { Line } from "../index.ts";
export const fatherText = {
  name: { en: "Father", ko: "아버지" },
  cooling: {
    en: "Hear that ticking? The pots are cooling. We’ll open the kiln at six.",
    ko: "딱딱 소리 들리지? 그릇이 식는 소리란다. 여섯 시에 가마를 열자꾸나.",
  },
  wheel: {
    en: "Rest your elbows on your knees. Let the wheel do the turning. I’ll fire what you make.",
    ko: "팔꿈치를 무릎에 대고 물레가 도는 대로 맡겨 보렴. 네가 빚으면 내가 구워 주마.",
  },
  evening: {
    en: "My hands are still warm from the fire. Come back at six and we’ll work together.",
    ko: "아직도 손에 불기가 남아 있네. 여섯 시에 와서 같이 일하자꾸나.",
  },
} satisfies Record<string, Line>;
