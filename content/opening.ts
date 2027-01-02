import { openingText } from "../locales/story/opening.ts";
import type { Line } from "../locales/index.ts";
type Parent = "mother" | "father";
type Beat = { id: string } & (
  | { kind: "card"; heading: Line; text: Line; action: Line }
  | { kind: "walk"; to: Parent; action: Line }
  | { kind: "line" | "wheel"; speaker: Parent; text: Line }
);

export const opening = [
  {
    id: "spring",
    kind: "card",
    heading: openingText.springHeading,
    text: openingText.springText,
    action: openingText.stepOutside,
  },
  {
    id: "yard",
    kind: "walk",
    to: "mother",
    action: openingText.findMother,
  },
  {
    id: "sleeves",
    kind: "line",
    speaker: "mother",
    text: openingText.sleeves,
  },
  {
    id: "kiln",
    kind: "walk",
    to: "father",
    action: openingText.findKiln,
  },
  {
    id: "hands",
    kind: "line",
    speaker: "father",
    text: openingText.hands,
  },
  {
    id: "clay",
    kind: "wheel",
    speaker: "father",
    text: openingText.clay,
  },
  {
    id: "fire",
    kind: "card",
    heading: openingText.fireHeading,
    text: openingText.fireText,
    action: openingText.takeBowl,
  },
  {
    id: "gift",
    kind: "walk",
    to: "mother",
    action: openingText.bringBowl,
  },
  {
    id: "needles",
    kind: "line",
    speaker: "mother",
    text: openingText.needles,
  },
  {
    id: "grown",
    kind: "card",
    heading: openingText.grownHeading,
    text: openingText.grownText,
    action: openingText.wake,
  },
] as const satisfies readonly Beat[];
