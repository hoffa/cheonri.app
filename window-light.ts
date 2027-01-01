import { Color, type BufferGeometry } from "three";

export type Pane = { start: number; count: number; warmth: number };
export const paperTint = 0xffdfaa;

// Recolour only the paper vertices. The wood lattice and the house's
// occlusion fade still use the same single mesh, including at night.
export function windowLight(geometry: BufferGeometry, panes: readonly Pane[]) {
  const colors = geometry.getAttribute("color");
  const daylight = new Color(paperTint);
  const lamp = new Color(4.9, 1.85, 0.29);
  const tint = new Color();
  let previous = 0;

  return (strength: number) => {
    // Match the daylight clock. A one-hour fade needs only 60 colour uploads.
    strength = Math.round(strength * 60) / 60;
    if (strength === previous || !panes.length) {
      return;
    }

    previous = strength;
    for (const { start, count, warmth } of panes) {
      tint.copy(daylight).lerp(lamp, strength * warmth);
      for (let i = start; i < start + count; i++) {
        colors.setXYZ(i, tint.r, tint.g, tint.b);
      }
    }

    colors.needsUpdate = true;
  };
}
