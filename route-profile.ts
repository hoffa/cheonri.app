// End distances are cumulative. The bend is the signed lateral offset
// halfway along each leg. Leg endpoints sit on the route's reference axis.
type Leg = { end: number; height: number; bend: number };
export function routeProfile<T extends Leg>(legs: readonly T[]) {
  let length = 0;
  let level = 0;
  const spans = legs.map((source) => {
    const { end, height, bend } = source;
    if (!(end > length) || ![end, height, bend].every(Number.isFinite)) {
      throw new Error(
        "Route legs need increasing distances and finite coordinates",
      );
    }
    const span = { start: length, base: level, end, height, bend, source };
    length = end;
    level = height;
    return span;
  });
  function locate(distance: number) {
    // Binary search keeps a distant sample independent of the path taken.
    let left = 0;
    let right = spans.length - 1;
    while (left <= right) {
      const mid = Math.floor((left + right) / 2);
      const leg = spans[mid];
      if (!leg) {
        break;
      }
      if (distance > leg.end) {
        left = mid + 1;
      } else if (distance <= leg.start && mid > 0) {
        right = mid - 1;
      } else {
        return leg;
      }
    }
    return spans.at(-1);
  }
  function sample(distance: number) {
    const leg = locate(distance);
    if (!leg) {
      return { y: 0, z: 0 };
    }
    const t = Math.min(
      1,
      Math.max(0, (distance - leg.start) / (leg.end - leg.start)),
    );
    return {
      z: leg.bend * Math.sin(Math.PI * t),
      y: leg.base + t * (leg.height - leg.base),
    };
  }
  return { length, sample, at: (distance: number) => locate(distance)?.source };
}
