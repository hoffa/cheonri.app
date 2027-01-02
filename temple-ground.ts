import { temple, templeCourt } from "./content/temple.ts";
import { tileSize } from "./terrain.ts";
import { scenery, type Season } from "./seasons.ts";
import { seedFor } from "./landscape.ts";

export function paintTemple(
  ctx: CanvasRenderingContext2D,
  left: number,
  top: number,
  season: Season,
) {
  const snow = season === "winter";
  if (
    Math.abs(left + tileSize / 2 - temple.x) < tileSize / 2 + temple.radius &&
    Math.abs(top + tileSize / 2 - temple.z) < tileSize / 2 + temple.radius
  ) {
    ctx.save();
    ctx.translate(temple.x, temple.z);
    ctx.fillStyle = scenery[season].path;
    for (const r of [7.9, 7.5, 7.1, 6.7]) {
      ctx.globalAlpha = snow ? 0.2 : 0.45;
      ctx.beginPath();
      ctx.ellipse(0, 0, r, r * 0.84, 0, 0, 2 * Math.PI);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
    const random = seedFor(temple.x, temple.z);
    for (let i = 0; i < 350; i++) {
      const angle = random() * Math.PI * 2;
      const r = random() ** 0.5 * 8;
      ctx.fillStyle = i % 2 ? "#f9dfa34a" : "#75503436";
      ctx.fillRect(
        Math.cos(angle) * r,
        Math.sin(angle) * r * 0.84,
        0.125 + random() * 0.32,
        0.125,
      );
    }

    for (let i = 0; i < 10; i++) {
      ctx.fillStyle = "#85786c";
      ctx.fillRect(-0.65, i * 0.63 - 1.2, 1.3, 0.61);
      ctx.fillStyle = i % 2 ? "#ccbfaa" : "#b8ad9f";
      ctx.fillRect(-0.65, i * 0.63 - 1.23, 1.3, 0.55);
    }

    for (const part of templeCourt) {
      ctx.fillStyle = "#372b424c";
      ctx.fillRect(
        part.x - part.halfX - 0.15,
        part.z - part.halfZ - 0.42,
        2 * part.halfX + 0.75,
        2 * part.halfZ + 0.6,
      );
    }

    ctx.restore();
  }
}
