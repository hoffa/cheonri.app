// Render pixels per metre in the focus plane at 1×. CSS and device pixel
// density affect only the final nearest-neighbour stretch.
export const pixelsPerMetre = 24;
const pixelBudget = 190000;
export const referenceHeight = 13.2;
export function renderSize(aspect: number, metres: number, zoom = 1) {
  const desired = Math.round(metres * pixelsPerMetre * zoom);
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

// The portrait is a closer, square crop with its own fixed magnification.
export const portraitSpan = 3.2;
export const portraitSize = renderSize(1, portraitSpan, 3.125);
