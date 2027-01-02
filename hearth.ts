// Four low-resolution poses, with the flame heights read from left to right.
// The coal bed stays anchored while a tongue leans, splits and curls back.
const heights = [
  [3, 4, 6, 5, 6, 8, 10, 7, 4, 5, 4, 2],
  [2, 4, 5, 4, 6, 9, 8, 6, 5, 7, 4, 3],
  [3, 5, 7, 6, 8, 10, 6, 5, 7, 6, 3, 2],
  [2, 4, 6, 7, 5, 7, 9, 8, 6, 4, 5, 3],
];
const width = 12;
const stride = 20;
export const fireStrip = [172, 232, stride * 3 + width, width] as const;

export function firePixel(x: number, y: number) {
  const frame = Math.floor((x + 4) / stride);
  const column = Math.min(width - 1, Math.max(0, x - frame * stride));
  const h = heights[frame]?.[column] ?? 0;
  const row = width - 1 - y;
  if (row === 0) {
    return (column + frame) % 3 === 0 ? 0xe44c1b : 0x842723;
  }
  if (row >= h) {
    if (row === h + 1 && (column + frame * 3) % 10 === 2) {
      return 0xfa7630;
    }

    return row === h ? 0x9c3420 : 0x391e29;
  }
  if (row < h * 0.42 && column > 1 && column < 10) {
    return 0xffee90;
  }

  return row < h * 0.72 ? 0xffae2d : 0xff5a1d;
}

const sequence = [0, 1, 2, 3, 1, 0, 3, 2];
export function fireOffset(seconds: number) {
  return (sequence[Math.floor(seconds * 6) % sequence.length] ?? 0) * stride;
}
