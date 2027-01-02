// Houses face +Z before rotation. Width and depth include the veranda.
export const houses = {
  jeongja: { width: 5.6, depth: 4.4, bays: 2, height: 3.03 },
  produce: { width: 4.1, depth: 2, bays: 1, height: 2.57 },
  cloth: { width: 4.1, depth: 2, bays: 1, height: 2.57 },
  shop: { width: 5.6, depth: 3.6, bays: 3, height: 3.05 },
  giwa: { width: 7.6, depth: 4, bays: 4, height: 3.13 },
  choga: { width: 5.6, depth: 3.6, bays: 3, height: 2.68 },
};
export type Style = keyof typeof houses;
export type Bounds = { x: number; z: number; halfX: number; halfZ: number };

function house(style: Style, x: number, z: number, turns: 0 | 1 | 2 | 3) {
  const { width, depth } = houses[style];
  const yaw = (turns * Math.PI) / 2;

  return {
    style,
    x,
    z,
    yaw,
    frontX: Math.round(Math.sin(yaw)),
    frontZ: Math.round(Math.cos(yaw)),
    halfX: (turns % 2 ? depth : width) / 2,
    halfZ: (turns % 2 ? width : depth) / 2,
  };
}

export const sites = [
  house("choga", 0, -7.35, 0),
  house("choga", -14.8, -5.6, 0),
  house("choga", 14.65, -5.6, 0),
  house("produce", -24, -4, 0),
  house("cloth", -31, -4, 0),
  house("choga", -40, -6.5, 0),
  house("giwa", -34, 9, 2),
  house("choga", -19, 10, 2),
  house("jeongja", 29, -5.45, 0),
  house("giwa", 40, -7.8, 0),
  house("choga", 35, 10.65, 2),
  house("jeongja", 18, 10.55, 2),
  house("jeongja", 62, -6, 0),
  house("shop", 110, -5.55, 0),
  house("choga", 107, 7.5, 2),
  house("giwa", 130, -6, 0),
  house("giwa", 137, 2.8, 3),
  house("choga", 124, 8.7, 2),
];

export type Site = (typeof sites)[number];
export const pavilions = sites.filter((s) => s.style === "jeongja");
