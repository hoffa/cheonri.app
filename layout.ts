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
  house("giwa", 0, -4.65, 0),
  house("choga", -7.4, 0.45, 1),
  house("choga", 7.4, 1.8, 3),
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

// The same overlapping terraces define the waterline and solid shoreline.
export const pond: Bounds[] = [
  { x: 1.2, z: 5.6, halfX: 3.25, halfZ: 1.25 },
  { x: 1.2, z: 5.6, halfX: 2.72, halfZ: 1.78 },
  { x: 1.2, z: 5.6, halfX: 1.84, halfZ: 2.12 },
];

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
  tree("pine", -5.85, -5.4, 1.19, 0.2),
  tree("pine", -8.7, -6.9, 0.84, 2.3),
  tree("plum", 5.96, -4.46, 1.05, 0.55),
  tree("pine", 8.55, -5.85, 1.26, 1.85),
  tree("plum", -4.45, 5.94, 0.98, 0.25),
  tree("pine", 6.14, 7.4, 0.84, 2.82),
  tree("pine", -9.3, 6.76, 1.25, 1.15),
];
export const obstacles = [...sites, ...flues, ...pond, ...trees];
