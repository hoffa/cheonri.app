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

    // A hand-laid approach. Vary the shoulders and chip a corner here and there.
    for (let i = 0; i < 10; i++) {
      const z = i * 0.625 - 1.25;
      const x = -0.75 + (random() - 0.5) * 0.14;
      const w = 1.45 + random() * 0.14;
      ctx.fillStyle = "#897967";
      ctx.fillRect(x, z + 0.08, w, 0.54);
      ctx.fillStyle = i % 2 ? "#cfc6b5" : "#b7b1a6";
      ctx.fillRect(x, z, w, 0.51);
      ctx.fillStyle = snow ? "#f2f8fa" : "#e8decc";
      ctx.fillRect(x + 0.08, z, w - 0.21, 0.09);
      for (let k = 0; k < 8; k++) {
        ctx.fillStyle = k % 2 ? "#7e716859" : "#f9f4da85";
        ctx.fillRect(
          x + random() * (w - 0.16),
          z + 0.08 + random() * 0.35,
          0.12,
          0.1,
        );
      }

      ctx.fillStyle = snow ? "#eef5ff" : "#8c8a56";
      if (i % 3 !== 1) {
        ctx.fillRect(x - 0.04, z + 0.35, 0.19, 0.22);
      }
      if (i % 3 !== 0) {
        ctx.fillRect(x + w - 0.1, z - 0.03, 0.22, 0.16);
      }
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
