import type { Bounds } from "../buildings.ts";
import type { Line } from "../simulation/story.ts";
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
    title: { en: "Jangdokdae", ko: "장독대" },
    period: { en: "Joseon Korea", ko: "조선 시대" },
    body: {
      en: "Families raised these jars off damp ground to age soybean paste and soy sauce.",
      ko: "땅의 습기를 피하려고 단을 쌓고 그 위에 독을 올려 된장과 간장을 숙성시켰어요.",
    },
  },
} satisfies Record<string, HistoricalNote>;

export const landmarks = [
  { bounds: homeJars, note: "jangdokdae" },
] as const satisfies readonly {
  bounds: Bounds;
  note: keyof typeof historyNotes;
}[];
