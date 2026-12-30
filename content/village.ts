import { merchant } from "./market.ts";
import { father } from "./father.ts";
import { initialLook } from "../appearance.ts";
import type { Gift, Place, Resident, Village } from "../simulation/story.ts";
const home: Place = {
  name: { en: "Home", ko: "집" },
  x: 1.85,
  z: -1.65,
  facing: -0.65,
};
const jars: Place = {
  name: { en: "Jar terrace", ko: "장독대" },
  x: -3.7,
  z: -1.5,
  facing: -1.99,
};
const tea: Place = {
  name: { en: "Tea platform", ko: "평상" },
  x: 5.94,
  z: 2.35,
  facing: 0.86,
};
const pond: Place = {
  name: { en: "Pond", ko: "연못" },
  x: 0.4,
  z: 5.65,
  facing: 0.3,
};

const pouch: Gift = {
  id: "plum-pouch",
  name: { en: "Embroidered pouch", ko: "수놓은 복주머니" },
  wear: { ornament: "pouch", pouchColor: "berry" },
};
export const mother = {
  id: "mother",
  name: { en: "Mother", ko: "어머니" },
  look: {
    ...initialLook,
    jacket: "ivory",
    jacketPattern: "plum",
    skirt: "indigo",
    pin: "binyeo",
    eyes: "soft",
    cheeks: "bare",
  },
  schedule: [
    {
      hour: 0,
      place: home,
      greeting: {
        en: "Still awake? Come sit by me. The floor’s warm by the stove.",
        ko: "아직 안 자니? 이리 와 앉아라. 아랫목이 따뜻하단다.",
      },
    },
    {
      hour: 6,
      place: home,
      greeting: {
        en: "You’re up! I saved you the crisp rice at the bottom of the pot.",
        ko: "일어났구나! 네가 좋아하는 누룽지 남겨 뒀다.",
      },
    },
    {
      hour: 9,
      place: jars,
      activity: "jars",
      greeting: {
        en: "Hold this lid for me, will you? The soy sauce smells sweeter today.",
        ko: "이 뚜껑 좀 들어 줄래? 오늘은 간장에서 단내가 나는구나.",
      },
    },
    {
      hour: 12,
      place: tea,
      greeting: {
        en: "I’ve poured two cups of barley tea. Sit with me a while.",
        ko: "보리차를 두 잔 따라 놨단다. 잠깐 같이 앉자꾸나.",
      },
    },
    {
      hour: 16,
      place: pond,
      greeting: {
        en: "See those ripples? You used to spend whole afternoons trying to catch that fish.",
        ko: "저 물결 보이니? 넌 저 물고기를 잡겠다고 한나절을 여기서 보내곤 했지.",
      },
    },
    {
      hour: 19,
      place: home,
      greeting: {
        en: "There you are. I kept your bowl warm under the quilt.",
        ko: "왔구나. 네 밥그릇은 이불 밑에 따뜻하게 묻어 뒀다.",
      },
    },
  ],
  topics: [
    {
      ask: {
        en: "Do you still have my little bowl?",
        ko: "제가 만든 그릇, 아직 있어요?",
      },
      answer: {
        en: "Of course. You were six. It leans a little to the left, so I keep my needles in it. They all roll to one side, right where I can find them.",
        ko: "그럼. 네가 여섯 살 때 빚었잖니. 왼쪽으로 살짝 기울어서 바늘을 담아 둔단다. 한쪽에 모여 있으니 찾기도 좋지.",
      },
    },
    {
      ask: {
        en: "What if I went to Hanyang?",
        ko: "제가 한양에 가면 어떨까요?",
      },
      answer: {
        en: "Then I’d sew an extra pocket inside your coat. One for your coins, and one for a letter home.",
        ko: "그럼 네 두루마기 안에 주머니를 하나 더 달아 줘야겠네. 하나는 노잣돈 넣고, 하나는 집에 부칠 편지 넣으라고.",
      },
    },
  ],
  gift: {
    item: pouch,
    affection: 5,
    thanks: {
      en: "For me? You even stitched the little blossoms. Here, tie it on for me.",
      ko: "이걸 내게 주려고? 작은 꽃까지 수놓았구나. 자, 네가 직접 달아 다오.",
    },
    today: {
      en: "I keep looking down at these tiny stitches. How long did you work on this?",
      ko: "자꾸만 이 고운 땀에 눈길이 가는구나. 얼마나 오래 수놓았니?",
    },
    later: {
      en: "The cloth seller asked where I bought my pouch. You should have seen her face when I told her my child made it.",
      ko: "포목전 아주머니가 이 복주머니를 어디서 샀냐더라. 우리 애가 만들었다니까 눈이 동그래지던걸.",
    },
  },
} satisfies Resident;
export const village: Village = {
  residents: [mother, father, merchant],
  keepsakes: [pouch],
};
