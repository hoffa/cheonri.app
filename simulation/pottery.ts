// Signed distance from the target profile at the foot, belly and rim.
export const stages = ["foot", "belly", "rim"] as const;
export type Profile = readonly [number, number, number];
export function deviation(stage: number, seconds: number) {
  return Math.round(
    100 * Math.sin(seconds * (2.2 + stage * 0.5) - Math.PI / 2),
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
