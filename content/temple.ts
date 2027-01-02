// A mountain terrace just uphill from the west trail. Offsets are local
// to its centre. Painting, collision and scenery use the same footprints.
export const temple = { x: -256, z: -56, radius: 9, blend: 26 };
export const templeCourt = [
  { kind: "hall", x: 0, z: -3.5, halfX: 3.92, halfZ: 2.24 },
  { kind: "pagoda", x: -3.45, z: 1.28, halfX: 1.02, halfZ: 1.02 },
  { kind: "lantern", x: 2, z: 0.68, halfX: 0.34, halfZ: 0.34 },
  { kind: "lantern", x: -2, z: 0.68, halfX: 0.34, halfZ: 0.34 },
  { kind: "bell", x: 4.86, z: 1.16, halfX: 1.28, halfZ: 0.74 },
] as const;

export function inCourt(x: number, z: number) {
  return (x - temple.x) ** 2 + (z - temple.z) ** 2 <= temple.radius ** 2;
}

export function courtBlocked(x: number, z: number) {
  return (
    courtPines.some((p) => Math.hypot(x - p.x, z - p.z) < p.radius + 0.5) ||
    templeCourt.some(
      (part) =>
        Math.abs(x - temple.x - part.x) < part.halfX + 0.3 &&
        Math.abs(z - temple.z - part.z) < part.halfZ + 0.3,
    )
  );
}

export const courtPines = [
  { x: -6.5, z: -2.8, scale: 1.42 },
  { x: -6.92, z: 0.7, scale: 1.12 },
  { x: -3.9, z: -7.1, scale: 1.56 },
  { x: 1.2, z: -7.6, scale: 1.45 },
  { x: 6.1, z: -4.2, scale: 1.56 },
  { x: 7.62, z: -0.8, scale: 1.16 },
].map((p) => ({
  ...p,
  x: temple.x + p.x,
  z: temple.z + p.z,
  kind: "pine" as const,
  radius: p.scale * 0.2,
}));
