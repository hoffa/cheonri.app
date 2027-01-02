// Signed distance from the target profile at the foot, belly and rim.
export const stages = ["foot", "belly", "rim"] as const;
export type Profile = readonly [number, number, number];
// Wheel coordinates use the same radii as the keepsake on the family table.
export const wheelScale = 240;
export const sections = [
  { radius: 0.18, change: 0.00065, y: 55 },
  { radius: 0.33, change: 0.0006, y: 4 },
  { radius: 0.4, change: 0.0008, y: -58 },
] as const;
export function radius(section: (typeof sections)[number], offset: number) {
  return section.radius + section.change * offset;
}

export function clayOffset(section: (typeof sections)[number], x: number) {
  return Math.max(
    -100,
    Math.min(
      100,
      Math.round((Math.abs(x) / wheelScale - section.radius) / section.change),
    ),
  );
}

export function quality(profile: Profile) {
  return 100 - Math.round(profile.reduce((sum, n) => sum + Math.abs(n), 0) / 3);
}

export const collapseLimit = 85;
export function wheel() {
  const marks: number[] = [];
  let failed = false;

  return {
    get stage() {
      return marks.length;
    },

    get failed() {
      return failed;
    },

    get marks(): readonly number[] {
      return marks;
    },

    press(offset: number) {
      if (
        failed ||
        marks.length >= stages.length ||
        !Number.isInteger(offset) ||
        Math.abs(offset) > 100
      ) {
        return;
      }
      if (Math.abs(offset) > collapseLimit) {
        failed = true;

        return;
      }

      marks.push(offset);
    },

    get result(): Profile | undefined {
      const [a, b, c] = marks;
      if (a !== undefined && b !== undefined && c !== undefined) {
        return [a, b, c];
      }

      return undefined;
    },
  };
}
