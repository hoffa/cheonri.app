// Compile-only checks. If a contract widens, TypeScript reports an unused expectation.
import type { ResidentId } from "../content/village.ts";
import {
  stock,
  type Dialogue,
  type Route,
  type Effect,
} from "../simulation/actions.ts";

export const badSpeaker: Dialogue<ResidentId> = {
  choices: [
    {
      label: { en: "Ask", ko: "묻기" },
      command: "ask",
      // @ts-expect-error A speaker must exist even in a nested branch.
      next: { speaker: "nobody" },
    },
  ],
};
// @ts-expect-error A direction must point to an actual resident.
export const badRoute: Route<ResidentId> = { to: "fathre" };
// @ts-expect-error Only scheduled activities with stock can offer products.
stock("jars");
// @ts-expect-error A transfer must reference a registered item.
export const badProduct: Effect = { buy: "unknown-good" };
