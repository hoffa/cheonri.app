// Render pixels per metre in the focus plane at 1×. CSS and device pixel
// density affect only the final nearest-neighbour stretch.
export const pixelsPerMetre = 24;
const pixelBudget = 190000;
export const referenceHeight = 13.2;

function renderSize(aspect: number, metres: number) {
  const desired = Math.round(metres * pixelsPerMetre);
  const height = Math.min(desired, Math.floor(Math.sqrt(pixelBudget / aspect)));

  return {
    width: Math.min(
      Math.round(height * aspect),
      Math.floor(pixelBudget / height),
    ),
    height,
  };
}

export function worldSize(aspect: number) {
  return renderSize(aspect, Math.max(referenceHeight, 8.4 / aspect));
}

// A larger preview shows more detail, but one render pixel covers the same
// distance on screen as it does in the village, to within one rounded texel.
export const portraitSpan = 3.2;
export function portraitSize(width: number, height: number, side: number) {
  const world = worldSize(width / height);

  return Math.max(1, Math.round((side * world.height) / height));
}
