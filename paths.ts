import type { Direction } from "./walk.ts";
export function distance(a: Direction, b: Direction) {
  return Math.hypot(a.x - b.x, a.z - b.z);
}

export function polyline(points: readonly Direction[]) {
  const spans = points.flatMap((a, i) => {
    const b = points[i + 1];
    if (!b) {
      return [];
    }

    const size = distance(a, b);
    if (!(size > 0)) {
      throw new Error("Duplicate path vertex");
    }

    return [{ a, b, size, dx: (b.x - a.x) / size, dz: (b.z - a.z) / size }];
  });

  return { spans, nearest: project(spans) };
}

type Segment = {
  a: Direction;
  b: Direction;
  size: number;
  dx: number;
  dz: number;
};

function project(spans: Segment[]) {
  const first = spans[0];
  if (!first) {
    throw new Error("A path needs two points");
  }

  const initial = first;

  return (p: Direction) => {
    let gap = Infinity;
    let edge = initial;
    let offset = 0;
    for (const s of spans) {
      const t = Math.max(
        0,
        Math.min(s.size, (p.x - s.a.x) * s.dx + (p.z - s.a.z) * s.dz),
      );
      const square =
        (p.x - s.a.x - s.dx * t) ** 2 + (p.z - s.a.z - s.dz * t) ** 2;
      if (square < gap) {
        gap = square;
        edge = s;
        offset = t;
      }
    }

    return {
      edge,
      gap: Math.sqrt(gap),
      point: { x: edge.a.x + edge.dx * offset, z: edge.a.z + edge.dz * offset },
    };
  };
}

// Only shared vertices are junctions. Project endpoints onto edges so a
// changing destination (e.g. a shopkeeper) needs no permanent graph nodes.
export function network(lines: readonly { spans: Segment[] }[]) {
  const spans = lines.flatMap((line) => line.spans);
  const nearest = project(spans);
  const key = (p: Direction) => String(p.x) + "/" + String(p.z);
  const links = new Map<string, Direction[]>();

  function connect(a: Direction, b: Direction) {
    const list = links.get(key(a)) ?? [];
    list.push(b);
    links.set(key(a), list);
  }

  for (const { a, b } of spans) {
    connect(a, b);
    connect(b, a);
  }

  function towards(goal: Direction) {
    const end = nearest(goal);
    const costs = new Map<string, { cost: number; next: Direction }>();
    const pending: Direction[] = [];

    function offer(p: Direction, next: Direction, cost: number) {
      if ((costs.get(key(p))?.cost ?? Infinity) > cost) {
        costs.set(key(p), { cost, next });
        pending.push(p);
      }
    }

    for (const p of [end.edge.a, end.edge.b]) {
      offer(p, end.point, distance(p, end.point));
    }

    // Propagate costs once per destination. Each frame only projects the walker.
    for (const p of pending) {
      const entry = costs.get(key(p));
      if (entry) {
        for (const q of links.get(key(p)) ?? []) {
          offer(q, p, entry.cost + distance(p, q));
        }
      }
    }

    return (start: ReturnType<typeof nearest>) => {
      const { a, b } = start.edge;
      const via = (p: Direction) =>
        distance(start.point, p) + (costs.get(key(p))?.cost ?? Infinity);
      const direct = start.edge === end.edge;
      const first = via(a) <= via(b) ? a : b;
      const length = direct ? distance(start.point, end.point) : via(first);

      function waypoints() {
        if (!Number.isFinite(length)) {
          return [];
        }

        const result = [start.point];
        let p: Direction | undefined = direct ? end.point : first;
        while (p) {
          result.push(p);
          if (p === end.point) {
            break;
          }

          p = costs.get(key(p))?.next;
        }

        return result;
      }

      return { remaining: start.gap + length, waypoints };
    };
  }

  return { nearest, towards };
}
