import { en, type Messages } from "./en.ts";
import { ko } from "./ko.ts";

export const languages = { en, ko } satisfies Record<string, Messages>;
export type Language = keyof typeof languages;
export function chooseLanguage(
  saved: string | null,
  preferred: readonly string[],
): Language {
  for (const code of [saved, ...preferred]) {
    const id = code?.toLowerCase().split("-")[0];
    if (id && Object.hasOwn(languages, id)) {
      return id as Language;
    }
  }
  return "en";
}
