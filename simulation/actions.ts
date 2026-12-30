import type { Good } from "./inventory.ts";
import type { Line, Save, Visit } from "./story.ts";

// Each activity contributes to a fresh menu. Only the simulation executes offers.
export type Context = {
  state: Save;
  person: string;
  activity: Visit["activity"];
  today: number;
  hour: number;
};
export type Command =
  | "give"
  | `topic-${number}`
  | "wheel"
  | "invite"
  | "glaze"
  | "display"
  | "sell"
  | "dusk"
  | "sweet"
  | "supper"
  | "pass"
  | "share"
  | "rest"
  | `buy-${Good}`;
export type Action = {
  command: Command;
  kind?: "gift" | "topic";
  label: Line;
  run: () => Line | undefined;
};
export type Menu = { greeting?: Line; actions: Action[] };
