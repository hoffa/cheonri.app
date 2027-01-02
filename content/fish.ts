import { fishText } from "../locales/story/fish.ts";
import { catalogKeys } from "../keys.ts";
import type { Product } from "./catalog.ts";
export const fish = {
  crucian: {
    name: fishText.crucian,
    price: 1,
    receipt: fishText.crucianReceipt,
  },
  loach: {
    name: fishText.loach,
    price: 2,
    receipt: fishText.loachReceipt,
  },
  carp: {
    name: fishText.carp,
    price: 3,
    receipt: fishText.carpReceipt,
  },
  catfish: {
    name: fishText.catfish,
    price: 4,
    receipt: fishText.catfishReceipt,
  },
  mandarin: {
    name: fishText.mandarin,
    price: 5,
    receipt: fishText.mandarinReceipt,
  },
} satisfies Record<string, Product>;
export const fishIds = catalogKeys(fish);
