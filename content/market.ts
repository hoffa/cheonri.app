import { initialLook } from "../appearance.ts";
import type { Resident, Place, Line } from "../simulation/story.ts";
import type { Good } from "../simulation/inventory.ts";
const stall: Place = {
  name: { en: "West market", ko: "서쪽 장터" },
  x: -24,
  z: -1.15,
  facing: 0.55,
};
const home: Place = {
  name: { en: "Cottage", ko: "초가집" },
  x: -15,
  z: 0,
  facing: -0.6,
};
const closed = {
  en: "The market opens at seven. Come see me by the baskets of pears.",
  ko: "장은 일곱 시에 열려요. 배가 담긴 광주리 옆으로 오세요.",
};
export const merchant = {
  id: "merchant",
  name: { en: "Bori", ko: "보리" },
  look: {
    ...initialLook,
    hair: "twin",
    pin: "daenggi",
    jacket: "berry",
    skirt: "pine",
    eyes: "almond",
    jacketPattern: "bands",
  },
  schedule: [
    { hour: 0, place: home, greeting: closed },
    {
      hour: 7,
      place: stall,
      activity: "market",
      greeting: {
        en: "Let me see what came out of your kiln! I have honey sweets for your mother and barley tea for supper.",
        ko: "가마에서 나온 그릇 좀 보여 주세요! 어머니 드릴 약과랑 저녁에 마실 보리차도 있어요.",
      },
    },
    { hour: 20, place: home, greeting: closed },
  ],
  topics: [
    {
      ask: { en: "What’s yakgwa?", ko: "약과가 뭐예요?" },
      answer: {
        en: "Flour and sesame oil, fried and soaked in honey syrup. Your mother always breaks hers in two.",
        ko: "밀가루에 참기름을 넣어 반죽하고 기름에 지져 꿀물에 재운 과자예요. 어머니는 늘 반으로 나눠 드시죠.",
      },
    },
  ],
} satisfies Resident;
export const names: Record<Good, Line> = {
  yakgwa: { en: "Yakgwa", ko: "약과" },
  tea: { en: "Barley tea", ko: "보리차" },
};
export const lines = {
  feed: { en: "Feed pet", ko: "밥 주기" },
  fed: { en: "Happy and full", ko: "배불러요" },
  market: {
    en: "Bori buys bowls at the west market from 7 AM to 8 PM. Take the lane past the jars.",
    ko: "서쪽 장터의 보리가 아침 일곱 시부터 저녁 여덟 시까지 그릇을 산단다. 장독대를 지나 쭉 가렴.",
  },
  sale: {
    en: "Just right for a bowl of soup. Here are your coins. Shall I wrap up some yakgwa?",
    ko: "국을 담으면 딱 좋겠어요. 여기 그릇값이에요. 약과도 싸 드릴까요?",
  },
  sweet: {
    en: "I tucked a little extra honey in the folds. Take it home to Mother.",
    ko: "꿀을 조금 더 발라 싸 드렸어요. 어머니께 가져다드리세요.",
  },
  tea: {
    en: "Steep it until the water turns gold. There’s enough for all three of you.",
    ko: "금빛이 돌 때까지 우려내세요. 세 식구가 마시기에 넉넉할 거예요.",
  },
  give: { en: "Give Mother the yakgwa", ko: "어머니께 약과 드리기" },
  thanks: {
    en: "You remembered! I’ll save half for you. It tastes better when we share.",
    ko: "잊지 않았구나! 반은 네 몫이야. 나눠 먹어야 더 맛있지.",
  },
  dusk: { en: "Help pack up until dusk", ko: "해 질 때까지 가게 일 돕기" },
  evening: {
    en: "The lanterns are lit. Follow them east, and give your parents my regards.",
    ko: "등불이 켜졌네요. 불빛 따라 동쪽으로 가세요. 부모님께 안부 전해 주세요.",
  },
  dinner: { en: "Gather for supper at home", ko: "집에서 함께 저녁 먹기" },
  rice: {
    en: "Sit close. The rice is hot. Your father washed the clay off his hands twice for this.",
    ko: "가까이 앉아라. 밥이 뜨겁단다. 네 아버지가 손에 묻은 흙을 두 번이나 씻고 오셨네.",
  },
  pour: { en: "Pour the barley tea", ko: "보리차 따르기" },
  pass: { en: "Pass the rice", ko: "밥 건네기" },
  toast: {
    en: "That roasted barley smells like autumn. Tell me, did you leave a bowl for us?",
    ko: "구수한 보리 냄새가 나니 가을 같구나. 우리 쓸 그릇도 하나 남겨 뒀니?",
  },
  father: {
    en: "When you were little, you’d fall asleep here with the spoon still in your hand.",
    ko: "어릴 땐 여기서 숟가락을 꼭 쥔 채로 잠이 들곤 했지.",
  },
  share: { en: "Share the yakgwa", ko: "약과 나눠 먹기" },
  last: { en: "Stay a little longer", ko: "조금 더 앉아 있기" },
  sweetEnd: {
    en: "Here’s your half. See? I saved you the bigger piece.",
    ko: "자, 네 몫이다. 봤지? 더 큰 쪽은 네 거야.",
  },
  end: {
    en: "Listen. Even the frogs by the pond have started singing. Take a lantern if you go out.",
    ko: "들어 보렴. 연못가 개구리도 노래를 시작했구나. 나갈 땐 등불을 가져가렴.",
  },
  morning: {
    en: "I put the last piece of yakgwa beside your rice. It’s still sweet.",
    ko: "마지막 남은 약과를 네 밥 옆에 두었다. 아직 달구나.",
  },
} satisfies Record<string, Line>;
