// Review these courtyard budgets when the scene or target devices change.
export const renderBudgets = {
  characterDraws: 5,
  characterTriangles: 6000,
  houseTriangles: 5000,
  framePixels: 190000,
} as const;

// Measured at full zoom-out with the low camera, including distant terrain.
// Compare with the scene before revising these allowances for new content.
export const explorationBudgets = {
  village: { draws: 110, triangles: 135000 },
  woods: { draws: 65, triangles: 85000 },
  summit: { draws: 50, triangles: 55000 },
};
