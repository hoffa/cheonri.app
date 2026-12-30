import { catalogKeys } from "../keys.ts";
import { fish, fishIds } from "./fish.ts";
import type { Line } from "../simulation/story.ts";

const replies = {
  yakgwa: {
    en: "I tucked a little extra honey in the folds. Take it home to Mother.",
    ko: "꿀을 조금 더 발라 싸 드렸어요. 어머니께 가져다드리세요.",
  },
  tea: {
    en: "Steep it until the water turns gold. There’s enough for all three of you.",
    ko: "금빛이 돌 때까지 우려내세요. 세 식구가 마시기에 넉넉할 거예요.",
  },
};
export type Product = { name: Line; price: number; receipt: Line };
export const products = {
  ...fish,
  yakgwa: {
    name: { en: "Yakgwa", ko: "약과" },
    price: 1,
    receipt: replies.yakgwa,
  },
  tea: {
    name: { en: "Barley tea", ko: "보리차" },
    price: 2,
    receipt: replies.tea,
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
