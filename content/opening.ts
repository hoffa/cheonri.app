type Text = { en: string; ko: string };
type Parent = "mother" | "father";
type Beat = { id: string } & (
  | { kind: "card"; heading: Text; text: Text; action: Text }
  | { kind: "walk"; to: Parent; action: Text }
  | { kind: "line" | "wheel"; speaker: Parent; text: Text }
);

export const opening = [
  {
    id: "spring",
    kind: "card",
    heading: { en: "Joseon · Age six", ko: "조선 · 여섯 살" },
    text: {
      en: "Father made bowls. Mother mended clothes. In the spring you turned six, you woke to the soft thump of clay in the yard.",
      ko: "아버지는 그릇을 빚고 어머니는 옷을 기워 살았다. 여섯 살이 되던 봄, 마당에서 흙을 치대는 소리에 눈을 떴다.",
    },
    action: { en: "Step outside", ko: "마당으로 나가기" },
  },
  {
    id: "yard",
    kind: "walk",
    to: "mother",
    action: { en: "Find Mother", ko: "어머니 찾아가기" },
  },
  {
    id: "sleeves",
    kind: "line",
    speaker: "mother",
    text: {
      en: "Here, let me roll up those sleeves. Your father’s saved a little lump of clay for you. Go on, he’s by the kiln.",
      ko: "이리 오렴. 소매부터 걷어 주마. 아버지가 네 몫으로 흙을 한 덩이 떼어 두셨단다. 가마 쪽으로 가 보렴.",
    },
  },
  {
    id: "kiln",
    kind: "walk",
    to: "father",
    action: { en: "Walk to Father’s kiln", ko: "아버지의 가마로 가기" },
  },
  {
    id: "hands",
    kind: "line",
    speaker: "father",
    text: {
      en: "A bowl for Mother? Then put your hands inside mine. Feel how the clay pushes back?",
      ko: "어머니께 드릴 그릇을 빚겠다고? 자, 아버지 손 안에 네 손을 넣어 보렴. 흙이 밀어내는 게 느껴지니?",
    },
  },
  {
    id: "clay",
    kind: "wheel",
    speaker: "father",
    text: {
      en: "Press when the bead crosses the green band. I’ll steady your hands.",
      ko: "구슬이 초록 띠를 지날 때 누르렴. 아버지가 손을 잡아 줄게.",
    },
  },
  {
    id: "fire",
    kind: "card",
    heading: { en: "Three days later", ko: "사흘 뒤" },
    text: {
      en: "The kiln has cooled. Among the rows of rice bowls, you spot the one with your thumbprint under the rim.",
      ko: "가마가 식었다. 늘어선 밥그릇 사이로 가장자리 아래에 손도장이 찍힌 작은 그릇이 보인다.",
    },
    action: { en: "Take your bowl", ko: "그릇 챙기기" },
  },
  {
    id: "gift",
    kind: "walk",
    to: "mother",
    action: { en: "Bring Mother your bowl", ko: "어머니께 그릇 가져가기" },
  },
  {
    id: "needles",
    kind: "line",
    speaker: "mother",
    text: {
      en: "For me? Look, all my needles roll to this side. Now I can pick one up without even looking.",
      ko: "내 거라고? 이것 좀 보렴. 바늘이 다 이쪽으로 모이네. 이젠 안 보고도 하나씩 집을 수 있겠구나.",
    },
  },
  {
    id: "grown",
    kind: "card",
    heading: {
      en: "Twelve years later · Age eighteen",
      ko: "열두 해 뒤 · 열여덟 살",
    },
    text: {
      en: "From the next room comes a familiar sound. A needle ticking against the side of a little clay bowl.",
      ko: "옆방에서 익숙한 소리가 들린다. 작은 그릇 가장자리에 바늘이 톡, 부딪히는 소리.",
    },
    action: { en: "Wake up", ko: "일어나기" },
  },
] as const satisfies readonly Beat[];
