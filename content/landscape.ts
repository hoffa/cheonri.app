// World coordinates in metres. Terrain features do not reference paths.
export const villageFloor = { west: -46, east: 148, north: -18, south: 18 };
export const river = {
  x: 86,
  halfWidth: 6,
  straight: 18,
  bend: 32,
  bankLength: 32,
};
export const summit = { x: -1720, z: -804 };
export const peaks = [
  { x: -1050, z: -1230, height: 534, radius: 760, top: 8 },
  { x: -736, z: -945, height: 384, radius: 610, top: 8 },
  { x: -442, z: 630, height: 298, radius: 570, top: 6 },
  { x: -1298, z: -950, height: 609, radius: 586, top: 6 },
  { x: -1402, z: -625, height: 639, radius: 480, top: 6 },
  { x: -1860, z: -508, height: 671, radius: 545, top: 8 },
  { x: -1998, z: -1042, height: 685, radius: 630, top: 8 },
  { x: -2370, z: -756, height: 574, radius: 832, top: 8 },
  { x: -1202, z: -1660, height: 560, radius: 751, top: 9 },
  { x: -790, z: 960, height: 404, radius: 595, top: 10 },
  { x: 430, z: -960, height: 259, radius: 725, top: 12 },
  { x: -726, z: -112, height: 266, radius: 252, top: 8 },
  { x: -508, z: -368, height: 210, radius: 216, top: 6 },
  { x: -252, z: 318, height: 46, radius: 55, top: 6 },
  { ...summit, height: 712, radius: 1856, top: 12 },
  { x: -1080, z: 620, height: 304, radius: 880, top: 9 },
  { x: -420, z: -984, height: 243, radius: 752, top: 6 },
  { x: 650, z: -525, height: 171, radius: 485, top: 8 },
  { x: 540, z: 715, height: 248, radius: 684, top: 10 },
];
export const trailhead = { x: villageFloor.west, z: 0 };
export const fork = { x: -126, z: 0 };
export const approach = { x: -1680, z: -780 };
export const westPath = [
  trailhead,
  fork,
  { x: -210, z: -58 },
  { x: -340, z: -35 },
  { x: -475, z: -198 },
  { x: -590, z: -138 },
  { x: -690, z: -290 },
  { x: -765, z: -440 },
  { x: -894, z: -378 },
  { x: -986, z: -561 },
  { x: -1130, z: -590 },
  { x: -1280, z: -733 },
  { x: -1240, z: -817 },
  { x: -1410, z: -796 },
  { x: -1494, z: -917 },
  { x: -1548, z: -811 },
  { x: -1620, z: -745 },
  approach,
  summit,
];
export const southPath = [
  fork,
  { x: -246, z: 105 },
  { x: -423, z: 183 },
  { x: -639, z: 132 },
  { x: -820, z: 57 },
  { x: -1080, z: 98 },
  { x: -1235, z: -96 },
  { x: -1345, z: -298 },
  { x: -1448, z: -336 },
  { x: -1510, z: -525 },
  { x: -1630, z: -579 },
  { x: -1582, z: -684 },
  approach,
];

// Survey points also serve as reproducible playground stops.
export const places = [
  { en: "Trailhead", ko: "등산로 입구", ...trailhead },
  { en: "Pine pass", ko: "솔고개", x: -210, z: -58 },
  { en: "Stone gates", ko: "돌문길", x: -475, z: -198 },
  { en: "High ridge", ko: "높은 능선", x: -765, z: -440 },
  { en: "Pine saddle", ko: "솔안부", x: -894, z: -378 },
  { en: "Azalea field", ko: "진달래밭", x: -1130, z: -590 },
  { en: "Split peaks", ko: "쌍봉길", x: -1240, z: -817 },
  { en: "Cloud pass", ko: "구름재", x: -1410, z: -796 },
  { en: "Granite steps", ko: "바위 계단", x: -1548, z: -811 },
  { en: "Sky ridge", ko: "하늘 능선", x: -1620, z: -745 },
  { en: "South valley", ko: "남쪽 골짜기", x: -639, z: 132 },
  { en: "South pass", ko: "남쪽 고개", x: -1345, z: -298 },
  { en: "Summit approach", ko: "정상길", ...approach },
  { en: "Summit", ko: "정상", ...summit },
  { en: "East bank", ko: "동쪽 강변", x: 102, z: 68 },
  { en: "North woods", ko: "북쪽 숲", x: -60, z: -120 },
];
