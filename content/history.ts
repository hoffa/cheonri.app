import { historyText } from "../locales/story/history.ts";
import type { Bounds } from "../buildings.ts";
import type { Line } from "../locales/index.ts";
import { homeJars } from "../layout.ts";

// Only publish a source link once the text has been checked against it.
// Images are local, credited assets loaded on inspection.
export type HistoricalNote = {
  title: Line;
  period: Line;
  body: Line;
  image?: { src: `./history/${string}`; alt: Line; credit: Line };
} & (
  | { status: "draft" }
  | { status: "reviewed"; source: { label: Line; url: `https://${string}` } }
);

export const historyNotes = {
  jangdokdae: {
    status: "draft",
    title: historyText.jars,
    period: historyText.joseon,
    body: historyText.contents,
  },
} satisfies Record<string, HistoricalNote>;

export const landmarks = [
  { bounds: homeJars, note: "jangdokdae" },
] as const satisfies readonly {
  bounds: Bounds;
  note: keyof typeof historyNotes;
}[];
