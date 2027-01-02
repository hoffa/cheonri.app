import { wheel } from "../simulation/pottery";
import type { Language } from "../locales";
import { pottery } from "./pottery";
import { range } from "./range";
import { embroidery } from "./embroidery";

export const practice = {
  archery: range,
  sewing: embroidery,
  pottery: (lang: Language) => pottery(lang, wheel(), () => {}),
};
