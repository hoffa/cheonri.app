import { catalogText } from "../locales/story/catalog.ts";
import { catalogKeys } from "../keys.ts";
import { fish, fishIds } from "./fish.ts";
import type { Line } from "../locales/index.ts";

export type Product = { name: Line; price: number; receipt: Line };
export const products = {
  ...fish,
  yakgwa: {
    name: catalogText.yakgwa,
    price: 1,
    receipt: catalogText.yakgwaReceipt,
  },
  tea: {
    name: catalogText.tea,
    price: 2,
    receipt: catalogText.teaReceipt,
  },
} satisfies Record<string, Product>;
export type Good = keyof typeof products;
export const goods = catalogKeys(products);

// A memory stores the last game day on which the event occurred.
export const memories = [
  "invited",
  "fed",
  "gift",
  "dinner",
  "tea",
  "net",
  "released",
  "fishGift",
  "paperPaid",
  "letterPaid",
  "sorted",
  "workHint",
] as const;
export type Memory = (typeof memories)[number];
export const activities = {
  paper: { motion: "jars" },
  teaching: { motion: "market" },
  fishStall: { motion: "market", stock: fishIds },
  pottery: { motion: "pottery" },
  jars: { motion: "jars" },
  market: { motion: "market", stock: ["yakgwa", "tea"] },
} as const satisfies Record<
  string,
  { motion: "pottery" | "jars" | "market"; stock?: readonly Good[] }
>;
export type Activity = keyof typeof activities;
