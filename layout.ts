import { barriers, crossings } from "./crossings.ts";
import { houses, sites, type Bounds } from "./buildings.ts";
import { pavilionBarriers } from "./pavilion.ts";
export { houses, sites, type Bounds, type Style } from "./buildings.ts";

// A low detached flue beside each thatched house.
export const flues = sites
  .filter((s) => s.style === "choga")
  .map((s) => ({
    x: s.x + Math.cos(s.yaw) * (houses[s.style].width / 2 + 0.35),
    z: s.z - Math.sin(s.yaw) * (houses[s.style].width / 2 + 0.35),
    halfX: 0.23,
    halfZ: 0.23,
  }));

// West and east edges of successive half-metre rows, from north to south.
// Water, the rock border and collision all use this outline.
const banks = [
  [0, 2.6],
  [-0.95, 3.4],
  [-1.45, 4.2],
  [-1.8, 5.15],
  [-1.9, 5.8],
  [-1.8, 6.05],
  [-1.45, 6.05],
  [-0.85, 5.78],
  [0.18, 5.45],
  [1.2, 4.98],
  [2.35, 4.05],
] as const;
export const pond: Bounds[] = banks.map(([west, east], i) => ({
  x: (east + west) / 2,
  halfX: (east - west) / 2,
  z: 7.2 + i * 0.5,
  halfZ: 0.25,
}));

export type Species = "pine" | "plum";

function tree(
  species: Species,
  x: number,
  z: number,
  scale: number,
  yaw: number,
) {
  const radius = 0.19 * scale;

  return { species, x, z, scale, yaw, halfX: radius, halfZ: radius };
}

export const trees = [
  tree("pine", -6.1, -5.9, 1.17, 0.2),
  tree("pine", -9.1, -7.45, 0.94, 2.3),
  tree("plum", 6.18, -4.05, 1.05, 0.55),
  tree("pine", 8.9, -6.45, 1.3, 1.85),
  tree("plum", -5.52, 4.7, 1.04, 0.5),
  tree("pine", 6.34, 6.98, 0.93, 2.82),
  tree("pine", -10.1, 6.94, 1.35, 1.15),
  tree("plum", -2.95, 10.4, 1.22, 0.24),
  tree("pine", 7.55, 11.7, 1.13, 1.67),
  tree("pine", 0.35, 14.7, 0.93, 0.73),
  ...[-1, 1].flatMap((side) => [
    tree("pine", side * 11.2, -8.8, 1.14, 0.6),
    tree("plum", side * 14.1, 5.75, 1.02, 1.2),
    tree("pine", side * 18.9, -6.4, 1.3, 1.7),
    tree("pine", side * 22.65, 6.17, 1.08, 0.36),
    tree("plum", side * 24.1, 8.46, 0.94, 1.86),
    tree("pine", side * 27.4, -9.49, 1.28, 1.9),
    tree("plum", side * 32.6, -10.84, 1.13, 1.14),
    tree("pine", side * 36.3, -5.1, 1.22, 0.1),
    tree("plum", side * 40, 5.65, 1.32, 1.14),
    tree("pine", side * 43.9, 2.4, 0.96, 0.88),
    tree("pine", side * 44.1, -6.6, 1.27, 0.58),
    tree("pine", side * 30.1, 12.9, 1.03, 2.35),
  ]),
  tree("plum", 24.3, -4.6, 1.24, 1.81),
  tree("plum", 33.86, -3.85, 1.15, 2.15),
  tree("plum", 29.8, 4.72, 0.92, 0.42),
  ...[48, 52, 56, 68, 72, 76, 97, 101, 105, 110, 114, 118, 122, 127, 132, 139]
    .flatMap((x, i) => [
      tree(
        i % 4 === 0 ? "plum" : "pine",
        x,
        x === 122 ? -7.5 : -3.4 - (i % 3),
        1 + (i % 3) * 0.18,
        i * 0.9,
      ),
      tree("pine", x + 0.8, -9 - (i % 4), 1.55, i * 0.6),
      tree(i % 3 === 0 ? "plum" : "pine", x - 0.75, 4 + (i % 3), 1.05, i * 0.5),
      tree("pine", x, 11.6 + (i % 3), 1.35, i),
    ])
    .filter(
      (t) =>
        !sites.some(
          (b) =>
            Math.abs(t.x - b.x) < b.halfX + 1.5 &&
            Math.abs(t.z - b.z) < b.halfZ + 1.4,
        ),
    ),
];

const footprints = {
  kiln: [3.6, 2.2],
  archery: [1.35, 0.72],
  sewing: [1.44, 0.82],
  pottery: [1.3, 1.3],
  stand: [1.45, 0.86],
  well: [1.98, 1.98],
  lantern: [0.4, 0.4],
  jangdokdae: [2.66, 1.6],
  pyeongsang: [2.6, 1.55],
  mortar: [0.84, 0.84],
  gate: [3, 0.82],
  notices: [2.1, 0.35],
  fence: [3.2, 0.32],
  grain: [1.14, 1.12],
  persimmons: [2.48, 0.68],
  wall: [3.2, 0.41],
} as const;
export type Fixture = keyof typeof footprints;

function fixture<K extends Fixture>(kind: K, x: number, z: number) {
  const [width, depth] = footprints[kind];

  return { kind, x, z, halfX: width / 2, halfZ: depth / 2 };
}

export const villageMortar = fixture("mortar", -16.65, -2.48);
export const kiln = fixture("kiln", 10.25, -2.45);
export const stand = fixture("stand", -1.6, -4.65);
export const homeJars = fixture("jangdokdae", -5.57, -2.8);
export const stations = [
  fixture("pottery", -3.25, 2.2),
  fixture("sewing", -1.5, 4.95),
  fixture("archery", 2.6, 2.6),
];
type Position = { x: number; z: number };
export function practiceAt(position: Position, actor?: Position) {
  const distance = (p: Position) =>
    Math.hypot(position.x - p.x, position.z - p.z);
  let range = actor ? Math.min(1.95, distance(actor)) : 1.95;
  let closest: (typeof stations)[number] | undefined;
  for (const station of stations) {
    const d = distance(station);
    if (d < range) {
      closest = station;
      range = d;
    }
  }

  return closest?.kind;
}

export const furnishings = [
  ...stations,
  villageMortar,
  fixture("persimmons", -11.25, -3.4),
  fixture("fence", -18.6, -3.95),
  fixture("notices", -27.6, -3.15),
  fixture("grain", -21, -3.55),
  fixture("grain", 106.3, -3.6),
  fixture("notices", 114.35, -2.35),
  fixture("gate", 121, -2.1),
  fixture("wall", 117.9, -2.1),
  fixture("wall", 124.1, -2.1),
  kiln,
  stand,
  homeJars,
  fixture("pyeongsang", 7.9, 3.56),
  fixture("pyeongsang", -7.2, 9.5),
  fixture("wall", -7.85, -5.06),
  fixture("wall", 7.92, -4.94),
  fixture("wall", -10.3, 11.92),
  fixture("wall", -7.1, 11.92),
  fixture("pyeongsang", 61, 4.6),
  fixture("well", 128, 4.7),
  fixture("jangdokdae", 111, 6.2),
  ...[47, 58, 74, 98, 116, 133].map((x) => fixture("lantern", x, 2.45)),
  fixture("well", -27.8, 4.56),
  fixture("well", 17.6, 4.55),
  fixture("pyeongsang", 25.9, 4.41),
  fixture("jangdokdae", -39.3, 5.6),
  fixture("jangdokdae", 40.3, -2.63),
  ...[-1, 1].flatMap((side) => [
    fixture("lantern", side * 10.8, 2.14),
    fixture("lantern", side * 20.85, -1.97),
    fixture("lantern", side * 35.12, 2.24),
  ]),
];
export const obstacles = [
  ...crossings.flatMap(barriers),
  ...sites.flatMap<Bounds>((site) =>
    site.style === "jeongja" ? pavilionBarriers(site) : [site],
  ),
  ...flues,
  ...pond,
  ...trees,
  ...furnishings,
];
