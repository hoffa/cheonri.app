// Houses face +Z before rotation. Width and depth include the veranda.
export const houses = {
  giwa: { width: 7.6, depth: 4, bays: 4, height: 3.13 },
  choga: { width: 5.6, depth: 3.6, bays: 3, height: 2.68 },
};
export type Style = keyof typeof houses;
export type Bounds = { x: number; z: number; halfX: number; halfZ: number };
function house(style: Style, x: number, z: number, turns: 0 | 1 | 2 | 3) {
  const { width, depth } = houses[style];
  return {
    style,
    x,
    z,
    yaw: (turns * Math.PI) / 2,
    halfX: (turns % 2 ? depth : width) / 2,
    halfZ: (turns % 2 ? width : depth) / 2,
  };
}
export const sites = [
  house("giwa", 0, -6.8, 0),
  house("choga", -10.55, -0.6, 1),
  house("choga", 10.95, 2.8, 3),
];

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
];

const footprints = {
  jangdokdae: [2.66, 1.6],
  pyeongsang: [2.6, 1.55],
  wall: [3.2, 0.41],
} as const;
export type Fixture = keyof typeof footprints;
function fixture(kind: Fixture, x: number, z: number) {
  const [width, depth] = footprints[kind];
  return { kind, x, z, halfX: width / 2, halfZ: depth / 2 };
}
export const furnishings = [
  fixture("jangdokdae", -5.57, -2.8),
  fixture("pyeongsang", 5.05, 2.09),
  fixture("pyeongsang", -7.2, 9.5),
  fixture("wall", -7.85, -5.06),
  fixture("wall", 7.92, -4.94),
  fixture("wall", -10.3, 11.92),
  fixture("wall", -7.1, 11.92),
];
export const obstacles = [
  ...sites,
  ...flues,
  ...pond,
  ...trees,
  ...furnishings,
];
