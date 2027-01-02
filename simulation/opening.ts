import { opening } from "../content/opening.ts";
import { validProfile, wheel, type Profile } from "./pottery.ts";

const lesson = opening.findIndex((step) => step.kind === "wheel");

function restore(raw: string | null) {
  if (raw === null) {
    return;
  }

  try {
    const saved: unknown = JSON.parse(raw);
    if (
      typeof saved !== "object" ||
      saved === null ||
      !("id" in saved) ||
      !("profile" in saved)
    ) {
      return;
    }

    const index =
      saved.id === "village"
        ? opening.length
        : opening.findIndex((step) => step.id === saved.id);
    if (index < 0) {
      return;
    }

    const profile = saved.profile;
    if (profile === null) {
      if (index <= lesson || index === opening.length) {
        return { index };
      }
    } else if (index >= lesson && validProfile(profile)) {
      return { index, profile };
    }
  } catch {
    return;
  }

  return undefined;
}

export function firstBowl(raw: string | null = null) {
  const saved = restore(raw);
  let index = saved?.index ?? 0;
  const clay = wheel(true, saved?.profile);
  let bowl: Profile | undefined = index > lesson ? saved?.profile : undefined;

  return {
    get current() {
      return opening[index];
    },

    get session() {
      return index === lesson && !bowl ? clay : undefined;
    },

    get bowl() {
      return bowl;
    },

    fire() {
      if (index === lesson && clay.ready) {
        bowl = clay.profile;
      }
    },

    skip() {
      index = opening.length;
    },

    advance() {
      if (index === lesson && !bowl) {
        return;
      }
      if (opening[index]) {
        index++;
      }
    },

    serialize() {
      return JSON.stringify({
        id: opening[index]?.id ?? "village",
        profile:
          bowl ?? (index === lesson ? clay.committed : undefined) ?? null,
      });
    },
  };
}
