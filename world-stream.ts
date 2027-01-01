import type { Direction } from "./walk.ts";

// Coordinates here are local to each layer, in cells. A map supplies the
// bounds, the visible radius and ownership of each loaded resource.
type Window = {
  radius: Direction;
  contains: (x: number, z: number) => boolean;
};
export function worldStream<Variant, Resource>(
  window: Window,
  create: (x: number, z: number, variant: Variant) => Resource,
  release: (resource: Resource) => void,
) {
  const active = new Map<string, Resource>();
  let previous: { x: number; z: number; variant: Variant } | undefined;

  function clear() {
    if (!previous) {
      return;
    }

    for (const resource of active.values()) {
      release(resource);
    }

    active.clear();
    previous = undefined;
  }

  function update(x: number, z: number, variant: Variant) {
    if (previous?.x === x && previous.z === z && previous.variant === variant) {
      return;
    }
    if (previous?.variant !== variant) {
      clear();
    }

    previous = { x, z, variant };
    const needed = new Map<string, Direction>();
    for (let i = x - window.radius.x; i <= x + window.radius.x; i++) {
      for (let j = z - window.radius.z; j <= z + window.radius.z; j++) {
        if (window.contains(i, j)) {
          needed.set(String(i) + "," + String(j), { x: i, z: j });
        }
      }
    }

    // Release first so a jump across the world never doubles the live set.
    for (const [id, resource] of active) {
      if (!needed.has(id)) {
        release(resource);
        active.delete(id);
      }
    }

    for (const [id, cell] of needed) {
      if (!active.has(id)) {
        active.set(id, create(cell.x, cell.z, variant));
      }
    }
  }

  return { update, clear };
}
