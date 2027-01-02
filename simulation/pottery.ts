import type { Point } from "./point.ts";

export const rings = 64;
export type Profile = {
  readonly height: number;
  readonly radii: readonly number[];
};
export const baseY = 64;
export const tilt = 0.245;
const vertical = Math.cos(tilt);
const clamp = (n: number, min: number, max: number) =>
  Math.max(min, Math.min(max, n));

export function blank(): Profile {
  return {
    height: 110,
    radii: Array.from(
      { length: rings },
      (_, i) => 59 + 5 * Math.sin((Math.PI * i) / (rings - 1)),
    ),
  };
}

export function thickness(height: number, r: number) {
  // The same clay stretches thinner as the wall grows taller or wider.
  return clamp(49000 / (height * r), 3, 9);
}

export function validProfile(p: unknown): p is Profile {
  return (
    typeof p === "object" &&
    p !== null &&
    "height" in p &&
    typeof p.height === "number" &&
    p.height >= 70 &&
    p.height <= 150 &&
    "radii" in p &&
    Array.isArray(p.radii) &&
    p.radii.length === rings &&
    p.radii.every((r: unknown) => typeof r === "number" && r >= 20 && r <= 110)
  );
}

export function quality(p: Profile) {
  // Reward smooth transitions and sound walls, regardless of silhouette.
  let bends = 0;
  let strain = 0;
  for (const [i, r] of p.radii.entries()) {
    if (i > 0 && i < rings - 1) {
      bends += Math.abs(2 * r - (p.radii[i - 1] ?? r) - (p.radii[i + 1] ?? r));
    }

    strain = Math.max(strain, 5 - thickness(p.height, r));
  }

  return clamp(
    100 - Math.round(Math.max(0, bends - 1) * 2 + strain * 22),
    0,
    100,
  );
}

export type Wheel = ReturnType<typeof wheel>;
export function wheel(assisted = false, saved?: Profile) {
  let profile = saved ?? blank();
  let edited = saved !== undefined;
  let failed = false;
  let stroke:
    { start: Point; before: Profile; side: number; rim: boolean } | undefined;
  const danger = () =>
    !assisted &&
    profile.radii.some((r) => r < 25 || thickness(profile.height, r) < 3.8);

  function move(p: Point) {
    if (!stroke) {
      return;
    }

    const { start, before, side, rim } = stroke;
    const height = rim
      ? clamp(before.height + (start.y - p.y) / vertical, 70, 150)
      : before.height;
    const center = rim ? height : clamp((baseY - p.y) / vertical, 0, height);
    const startIndex = Math.round(
      clamp((baseY - start.y) / (before.height * vertical), 0, 1) * (rings - 1),
    );
    const startRadius = before.radii[startIndex] ?? 60;
    const target = clamp(startRadius - 4 + side * (p.x - start.x), 20, 110);
    const radii = before.radii.map((r, i) => {
      const y = (height * i) / (rings - 1);
      const weight = Math.exp(-(((y - center) / 23) ** 2));
      const smooth =
        ((before.radii[i - 1] ?? r) + (before.radii[i + 1] ?? r)) / 2;

      return clamp(
        r + weight * (target - startRadius + (smooth - r) * 0.65),
        20,
        110,
      );
    });
    profile = { height, radii };
  }

  function cancel() {
    if (stroke) {
      profile = stroke.before;
      stroke = undefined;
    }
  }

  return {
    get profile() {
      return profile;
    },

    get committed() {
      return edited ? (stroke?.before ?? profile) : undefined;
    },

    get failed() {
      return failed;
    },

    get danger() {
      return danger();
    },

    get ready() {
      return edited && !stroke && !failed;
    },

    down(p: Point) {
      if (failed || stroke) {
        return;
      }

      const y = (baseY - p.y) / vertical;
      const i = Math.round(clamp(y / profile.height, 0, 1) * (rings - 1));
      const r = profile.radii[i] ?? 60;
      if (y < -10 || y > profile.height + 20 || Math.abs(p.x) > r + 25) {
        return;
      }

      stroke = {
        start: p,
        before: profile,
        side: p.x < 0 ? -1 : 1,
        rim: y > profile.height - 18,
      };
      move(p);
    },
    move,
    cancel,
    up(p: Point) {
      if (!stroke) {
        return;
      }

      move(p);
      stroke = undefined;
      edited = true;
      failed = danger();
    },

    reset() {
      stroke = undefined;
      profile = blank();
      edited = false;
      failed = false;
    },
  };
}
