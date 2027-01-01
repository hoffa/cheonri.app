import { scenery, type Season } from "./seasons.ts";
// A repeating patch of grass gives a sense of speed without a map or obstacles.
export function field(season: Season) {
  const palette = scenery[season];
  const tile = document.createElement("canvas");
  tile.height = 256;
  tile.width = 256;
  const ctx = tile.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas 2D is unavailable");
  }

  let seed = 147;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  ctx.fillStyle = palette.grass;
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) {
    const x = Math.floor(random() * 256);
    const y = Math.floor(random() * 256);
    ctx.fillStyle = palette.flecks[i % 4] ?? palette.grass;
    ctx.fillRect(x, y, i < 250 ? 9 : 2, i < 250 ? 5 : 1);
    if (season !== "winter" && i % 32 === 0) {
      ctx.fillStyle = "#789652";
      ctx.fillRect(x, y, 4, 1);
      ctx.fillRect(x + 1, y - 2, 1, 2);
      ctx.fillRect(x + 3, y - 1, 1, 1);
      ctx.fillStyle = i % 128 ? "#c3d67c" : "#fff2bf";
      ctx.fillRect(x + 1, y - 3, 2, 2);
    }
  }

  // Small stationary flower patches make turns legible in the open field.
  if (season === "spring" || season === "summer") {
    for (const [cx, cy, color] of [
      [66, 59, "#fff6d7"],
      [202, 117, "#ffb097"],
      [114, 197, "#ffdb66"],
    ] as const) {
      for (let i = 0; i < 15; i++) {
        const x = cx + Math.round(random() * 19);
        const y = cy + Math.round(random() * 13);
        ctx.fillStyle = "#65874a";
        ctx.fillRect(x - 1, y, 4, 3);
        ctx.fillStyle = color;
        ctx.fillRect(x, y - 1, 3, 2);
        ctx.fillRect(x + 1, y - 2, 1, 4);
      }
    }
  }

  return tile;
}
