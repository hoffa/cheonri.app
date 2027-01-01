// Independent fixed-rate tasks. Keep fractional ticks across frame rates.
export function fixedRate(hz: number, update: (seconds: number) => void) {
  const step = 1 / hz;
  let pending = 0;

  return (seconds: number) => {
    pending += seconds;
    while (pending + 1e-9 >= step) {
      pending -= step;
      update(step);
    }
  };
}

// RAF timestamps in milliseconds. Drop long pauses instead of replaying them.
export function frameClock() {
  let last: number | undefined;
  let due = 0;
  let rate = 0;

  return (now: number, hz: number) => {
    if (rate !== hz) {
      due = now;
      rate = hz;
    }
    if (now < due - 0.5) {
      return;
    }

    const elapsed = last === undefined ? 0 : Math.min(0.1, (now - last) / 1000);
    last = now;
    const interval = 1000 / hz;
    due = (now - due >= interval ? now : due) + interval;

    return elapsed;
  };
}
