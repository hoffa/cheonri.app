import { scenery, type Season } from "./seasons.ts";
import type { trees } from "./layout.ts";
import type { Crossing } from "./crossings.ts";

type Paint = CanvasRenderingContext2D;
type Random = () => number;

// All marks are baked at terrain resolution. Local seeds keep a tree's
// understory stable across tile seams and season changes.
export function understory(
  c: Paint,
  t: (typeof trees)[number],
  season: Season,
) {
  let seed = 1 + Math.abs(Math.round(t.x * 1381 + t.z * 271));
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  c.save();
  c.translate(t.x, t.z);
  c.scale(t.scale, t.scale);

  const plum = t.species === "plum";

  const leaf = {
    spring: "#598142",
    summer: "#437945",
    autumn: "#947333",
    winter: "#a7b9c4",
  }[season];
  const flowers = {
    spring: "#ffbdd0",
    summer: "#c6acff",
    autumn: "#ffd96c",
    winter: "#f9ffff",
  }[season];
  // Broken canopy shade and a darker footing at the trunk.
  for (let i = 0; i < 13; i++) {
    const angle = i * 2.4;
    const radius = i === 0 ? 0 : 0.55 + rand() * 0.7;
    c.fillStyle = i === 0 ? "#27354438" : "#26374419";
    c.beginPath();
    c.ellipse(
      0.63 + Math.cos(angle) * radius,
      -0.42 + Math.sin(angle) * radius * 0.8,
      i === 0 ? 1.44 : 0.77,
      i === 0 ? 1.12 : 0.58,
      0,
      0,
      2 * Math.PI,
    );
    c.fill();
  }

  c.fillStyle = "#29303e47";
  c.fillRect(-0.28, -0.3, 0.75, 0.52);
  for (let i = 0; i < 60; i++) {
    const angle = rand() * Math.PI * 2;
    const radius = 0.48 + rand() * 1.65;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius * 0.85;
    c.fillStyle = plum ? scenery[season].litter : leaf;
    c.fillRect(x, z, 0.13, 0.075);
    if (i % 10 === 0) {
      clump(c, x, z, leaf, flowers, rand);
    }
  }

  c.restore();
}

function clump(
  c: Paint,
  x: number,
  z: number,
  leaf: string,
  bloom: string,
  rand: Random,
) {
  for (let i = 0; i < 7; i++) {
    const a = x + rand() * 0.56 - 0.28;
    const b = z + rand() * 0.38 - 0.19;
    c.fillStyle = leaf;
    c.fillRect(a - 0.12, b, 0.23, 0.12);
    c.fillRect(a, b - 0.16, 0.075, 0.26);
    if (i % 2 === 0) {
      c.fillStyle = i === 0 ? "#fff4c7" : bloom;
      c.fillRect(a - 0.08, b - 0.15, 0.17, 0.105);
      c.fillRect(a - 0.04, b - 0.19, 0.09, 0.19);
    }
  }
}

export function riverDetail(
  c: Paint,
  river: Crossing,
  season: Season,
  rand: Random,
) {
  const winter = season === "winter";
  const top = river.z - river.bankLength / 2;
  const left = river.x - river.span / 2;
  c.fillStyle = winter ? "#779db0" : "#377e83";
  c.fillRect(left, top, river.span, river.bankLength);
  for (let i = 0; i < river.bankLength * 4; i++) {
    const z = top + i * 0.25;
    for (const side of [-1, 1]) {
      const bank = river.x + (side * river.span) / 2;
      const shoal = 1.65 + Math.sin(i * 0.14 + side) * 0.52 + rand() * 0.4;
      c.fillStyle = winter ? "#9ec8d4" : "#509b96";
      c.fillRect(bank, z, -side * shoal, 0.26);
      c.fillStyle = winter ? "#c9e2e4" : "#76b5a0";
      c.fillRect(bank, z, -side * shoal * 0.55, 0.26);
      const rock =
        bank + side * ((rand() - 0.5) * 0.35 + Math.sin(i * 0.14) * 0.26);
      const stone = i % 3 ? "#908b79" : "#b5a692";
      if (i % 2 === 0 && rand() > 0.24) {
        c.fillStyle = "#495957";
        c.fillRect(rock - 0.38, z, 0.76, 0.45);
        c.fillStyle = winter ? "#edf6f3" : stone;
        c.fillRect(rock - 0.32, z, 0.64, 0.29);
      }
      if (rand() < 0.24 && Math.abs(z - river.z) > river.width / 2 + 0.6) {
        for (let j = 0; j < 7; j++) {
          c.fillStyle = j % 2 ? "#5b753f" : "#9fb44e";
          if (winter || season === "autumn") {
            c.fillStyle = j % 2 ? "#997540" : "#dab963";
          }

          c.fillRect(
            rock + rand() * 0.66 - 0.33,
            z,
            0.085,
            -0.16 - rand() * 0.44,
          );
        }
      }
    }
  }

  for (let i = 0; i < 200; i++) {
    const x = left + 1 + rand() * (river.span - 2);
    const z = top + rand() * (river.bankLength - 1.4);
    c.fillStyle = i % 5 ? "#559790" : "#bce2c9";
    c.fillRect(x, z, 0.07, 0.2 + rand() * 0.8);
    c.fillRect(x + 0.15, z + 0.14, 0.065, 0.16);
  }

  c.fillStyle = "#17383475";
  c.fillRect(
    left,
    river.z - river.width / 2 - 0.45,
    river.span,
    river.width + 0.5,
  );
}
