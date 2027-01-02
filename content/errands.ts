import { errandsText } from "../locales/story/errands.ts";
import type { ResidentId } from "./village.ts";
import type { Line } from "../locales/index.ts";
import type { Memory } from "./catalog.ts";
import { catalogKeys } from "../keys.ts";

type Delivery = {
  from: ResidentId;
  to: ResidentId;
  name: Line;
  pay: number;
  completed: Memory;
  accept: Line;
  received: Line;
};
export const deliveries = {
  paper: {
    from: "printer",
    to: "teacher",
    name: errandsText.paper,
    pay: 5,
    completed: "paperPaid",
    accept: errandsText.paperAccept,
    received: errandsText.paperReceived,
  },
  letter: {
    from: "teacher",
    to: "printer",
    name: errandsText.practice,
    pay: 3,
    completed: "letterPaid",
    accept: errandsText.practiceAccept,
    received: errandsText.practiceReceived,
  },
} as const satisfies Record<string, Delivery>;
export type Parcel = keyof typeof deliveries;
export const parcels = catalogKeys(deliveries);
