import type { Line } from "../index.ts";
export const workshopText = {
  reset: { en: "Start over", ko: "다시 빚기" },
  fire: { en: "Fire clay", ko: "굽기" },
  pottery: { en: "Pottery", ko: "물레질" },
  archery: { en: "Archery", ko: "활쏘기" },
  sewing: { en: "Plum embroidery", ko: "매화 자수" },
  trace: {
    en: "Follow the gold dot clockwise",
    ko: "금빛 점을 따라 시계 방향으로 수놓으세요",
  },
  aim: {
    en: "Hold to draw, drag to aim, release to shoot",
    ko: "길게 눌러 시위를 당기고 조준한 뒤 놓으세요",
  },
  again: { en: "Tap to try again", ko: "눌러서 다시 하기" },
  leave: { en: "Back", ko: "돌아가기" },
  danger: {
    en: "Too far! Ease back before letting go",
    ko: "무너져요! 놓기 전에 조금 되돌리세요",
  },
  collapsed: { en: "The clay folded in", ko: "그릇이 주저앉았어요" },
} satisfies Record<string, Line>;
