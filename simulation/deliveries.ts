import { deliveries, type Parcel } from "../content/errands.ts";
import { day, type Save } from "./story.ts";
import { earn } from "./inventory.ts";

// Hold one parcel until handoff, even across midnight. The payout date
// controls repeat jobs so yesterday's parcel cannot be cashed twice today.
export function accept(state: Save, resident: string | undefined, key: Parcel) {
  const job = deliveries[key];
  if (
    resident !== job.from ||
    state.parcel !== undefined ||
    state.memories[job.completed] === day(state.minutes)
  ) {
    return false;
  }

  state.parcel = key;

  return true;
}

export function deliver(
  state: Save,
  resident: string | undefined,
  key: Parcel,
) {
  const job = deliveries[key];
  const today = day(state.minutes);
  if (
    resident !== job.to ||
    state.parcel !== key ||
    state.memories[job.completed] === today ||
    !earn(state.inventory, job.pay)
  ) {
    return false;
  }

  delete state.parcel;
  state.memories[job.completed] = today;

  return true;
}
