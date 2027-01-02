import { catalogKeys } from "../keys.ts";
import { en, type Messages } from "./en.ts";
import { ko } from "./ko.ts";

export const languages = { en, ko } satisfies Record<string, Messages>;
export type Language = keyof typeof languages;
export type Line = Readonly<Record<Language, string>>;
export function chooseLanguage(
  saved: string | null,
  preferred: readonly string[],
): Language {
  for (const code of [saved, ...preferred]) {
    const id = code?.toLowerCase().split("-")[0];
    const match = catalogKeys(languages).find((language) => language === id);
    if (match !== undefined) {
      return match;
    }
  }

  return "en";
}
