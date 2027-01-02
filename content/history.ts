import { historyText } from "../locales/story/history.ts";
import type { Bounds } from "../buildings.ts";
import type { Line } from "../locales/index.ts";
import { homeJars, villageMortar } from "../layout.ts";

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

function household(title: Line, body: Line, article: `E${number}`) {
  return {
    status: "reviewed",
    title,
    body,
    period: historyText.daily,
    source: {
      label: historyText.academy,
      url: `https://encykorea.aks.ac.kr/Article/${article}`,
    },
  } as const satisfies HistoricalNote;
}

export const historyNotes = {
  jangdokdae: household(historyText.jars, historyText.contents, "E0048394"),
  mortar: household(historyText.mortar, historyText.pounding, "E0049788"),
} satisfies Record<string, HistoricalNote>;

export const landmarks = [
  { bounds: villageMortar, note: "mortar" },
  { bounds: homeJars, note: "jangdokdae" },
] as const satisfies readonly {
  bounds: Bounds;
  note: keyof typeof historyNotes;
}[];
