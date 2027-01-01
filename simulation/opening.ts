import { opening } from "../content/opening.ts";
import { wheel, collapseLimit } from "./pottery.ts";

const lesson = opening.findIndex((step) => step.kind === "wheel");

function validMarks(value: unknown): value is number[] {
  return (
    Array.isArray(value) &&
    value.every(
      (n: unknown) =>
        typeof n === "number" &&
        Number.isInteger(n) &&
        Math.abs(n) <= collapseLimit,
    )
  );
}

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
      !("marks" in saved) ||
      !validMarks(saved.marks)
    ) {
      return;
    }

    const index =
      saved.id === "village"
        ? opening.length
        : opening.findIndex((step) => step.id === saved.id);
    const count = saved.marks.length;
    if (index === -1) {
      return;
    }
    if (index === opening.length && count === 0) {
      return { index, marks: [] };
    }
    if (index < lesson && count !== 0) {
      return;
    }
    if (index === lesson && count >= 3) {
      return;
    }
    if (index > lesson && count !== 3) {
      return;
    }

    return { index, marks: saved.marks };
  } catch {
    return;
  }
}

export function firstBowl(raw: string | null = null) {
  const saved = restore(raw);
  let index = saved?.index ?? 0;
  const clay = wheel();
  for (const mark of saved?.marks ?? []) {
    clay.press(mark);
  }

  return {
    get current() {
      return opening[index];
    },

    get session() {
      return opening[index]?.kind === "wheel" && !clay.result
        ? clay
        : undefined;
    },

    get bowl() {
      return clay.result;
    },

    press(offset: number) {
      if (opening[index]?.kind === "wheel") {
        clay.press(Math.round(offset * 0.65));
      }
    },

    skip() {
      index = opening.length;
    },

    advance() {
      if (opening[index]?.kind === "wheel" && !clay.result) {
        return;
      }
      if (opening[index]) {
        index++;
      }
    },

    serialize() {
      return JSON.stringify({
        id: opening[index]?.id ?? "village",
        marks: clay.marks,
      });
    },
  };
}
