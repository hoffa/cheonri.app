import { initialLook } from "../appearance.ts";
import type { Place, Resident } from "../simulation/story.ts";
import { kiln } from "../layout.ts";
const workshop: Place = {
  x: kiln.x + 1.3,
  z: -0.72,
  facing: -3.06,
  name: { en: "Kiln", ko: "가마" },
};
const home: Place = {
  x: 4.6,
  z: 0,
  facing: -1.2,
  name: { en: "Home", ko: "집" },
};
export const father = {
  id: "father",
  name: { en: "Father", ko: "아버지" },
  look: {
    ...initialLook,
    hair: "sangtu",
    pin: "none",
    jacket: "hemp",
    cut: "pants",
    pants: "indigo",
    skin: "amber",
    brows: "straight",
    eyes: "happy",
    cheeks: "bare",
  },
  schedule: [
    {
      hour: 0,
      place: home,
      greeting: {
        en: "Hear that ticking? The pots are cooling. We’ll open the kiln at six.",
        ko: "딱딱 소리 들리지? 그릇이 식는 소리란다. 여섯 시에 가마를 열자꾸나.",
      },
    },
    {
      hour: 6,
      place: workshop,
      activity: "pottery",
      greeting: {
        en: "Rest your elbows on your knees. Let the wheel do the turning. I’ll fire what you make.",
        ko: "팔꿈치를 무릎에 대고 물레가 도는 대로 맡겨 보렴. 네가 빚으면 내가 구워 주마.",
      },
    },
    {
      hour: 19,
      place: home,
      greeting: {
        en: "My hands are still warm from the fire. Come back at six and we’ll work together.",
        ko: "아직도 손에 불기가 남아 있네. 여섯 시에 와서 같이 일하자꾸나.",
      },
    },
  ],
  topics: [],
} satisfies Resident;
