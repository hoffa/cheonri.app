// One row per landscape. A bend covers one horizontal run, with its
// signed offset at the halfway point. Heights are relative to the village.
export const westRange = [
  {
    name: { en: "Mountain trail", ko: "등산로" },
    terrain: "woods",
    run: 48,
    legs: [
      { height: 10, bend: 4 },
      { height: 27, bend: -8 },
      { height: 41, bend: 9 },
      { height: 54, bend: -5 },
    ],
  },
  {
    name: { en: "Pine pass", ko: "솔고개" },
    terrain: "woods",
    run: 48,
    legs: [
      { height: 69, bend: 8 },
      { height: 84, bend: -8 },
      { height: 100, bend: 4 },
      { height: 112, bend: -7 },
    ],
  },
  {
    name: { en: "Stone gates", ko: "돌문길" },
    terrain: "gorge",
    run: 48,
    legs: [
      { height: 132, bend: -9 },
      { height: 153, bend: 8 },
      { height: 156, bend: -6 },
      { height: 178, bend: 9 },
    ],
  },
  {
    name: { en: "High ridge", ko: "높은 능선" },
    terrain: "ridge",
    run: 48,
    legs: [
      { height: 201, bend: -7 },
      { height: 220, bend: 8 },
      { height: 224, bend: -8 },
      { height: 246, bend: 9 },
      { height: 268, bend: -7 },
      { height: 291, bend: 9 },
    ],
  },
  {
    name: { en: "Pine saddle", ko: "솔안부" },
    terrain: "woods",
    run: 48,
    legs: [
      { height: 304, bend: -8 },
      { height: 294, bend: 6 },
      { height: 286, bend: -10 },
      { height: 288, bend: 7 },
      { height: 301, bend: -5 },
    ],
  },
  {
    name: { en: "Azalea field", ko: "진달래밭" },
    terrain: "meadow",
    run: 48,
    legs: [
      { height: 318, bend: 9 },
      { height: 330, bend: -9 },
      { height: 344, bend: 6 },
      { height: 361, bend: -8 },
    ],
  },
  {
    name: { en: "Split peaks", ko: "쌍봉길" },
    terrain: "gorge",
    run: 48,
    legs: [
      { height: 384, bend: -6 },
      { height: 406, bend: 5 },
      { height: 424, bend: -6 },
      { height: 447, bend: 7 },
      { height: 468, bend: -6 },
    ],
  },
  {
    name: { en: "Cloud pass", ko: "구름재" },
    terrain: "meadow",
    run: 48,
    legs: [
      { height: 476, bend: 9 },
      { height: 475, bend: -8 },
      { height: 480, bend: 9 },
      { height: 496, bend: -4 },
    ],
  },
  {
    name: { en: "Granite steps", ko: "바위 계단" },
    terrain: "steps",
    run: 48,
    legs: [
      { height: 518, bend: -7 },
      { height: 541, bend: 6 },
      { height: 563, bend: -5 },
      { height: 585, bend: 6 },
      { height: 608, bend: -8 },
    ],
  },
  {
    name: { en: "Sky ridge", ko: "하늘 능선" },
    terrain: "ridge",
    run: 48,
    legs: [
      { height: 628, bend: 9 },
      { height: 649, bend: -9 },
      { height: 671, bend: 8 },
      { height: 692, bend: -7 },
      { height: 712, bend: 6 },
    ],
  },
  {
    name: { en: "Summit approach", ko: "정상길" },
    terrain: "ridge",
    run: 16,
    legs: [{ height: 712, bend: 0 }],
  },
] as const;
