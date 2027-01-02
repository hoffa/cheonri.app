import type { Point } from "../simulation/point";
export type Brush = CanvasRenderingContext2D;
export type Activity = {
  down(p: Point): void;
  move(p: Point): void;
  up(p: Point): void;
  cancel(): void;
  tick?(dt: number): void;
  backdrop(c: Brush): void;
  paint(c: Brush): void;
  heading(): string;
  hint(): string;
  result(): string | undefined;
};
export const cream = "#fff2cc";
export const gold = "#ffd27b";
export const ink = "#213737";

export function oval(
  c: Brush,
  color: string,
  x: number,
  y: number,
  w: number,
  h = w,
) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
  c.fill();
}

export function stroke(
  c: Brush,
  color: string,
  width: number,
  ...points: number[]
) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.beginPath();
  for (let i = 0; i < points.length; i += 2) {
    c.lineTo(points[i] ?? 0, points[i + 1] ?? 0);
  }

  c.stroke();
}

export function text(
  c: Brush,
  label: string,
  x: number,
  y: number,
  size: number,
  color = cream,
) {
  c.font = "bold " + String(size) + 'px "Source Sans 3", sans-serif';
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillStyle = color;
  c.fillText(label, x, y, 282);
}

export function wood(c: Brush, top: number) {
  c.fillStyle = "#95563c";
  c.fillRect(-800, top, 1600, 1100);
  for (let y = top; y < 800; y += 36) {
    stroke(c, "#683d34", 3, -800, y, 800, y);
    stroke(c, "#c28054", 1, -800, y + 2, 800, y + 2);
    for (let x = -450; x < 450; x += 91) {
      const grain = y + 16 + Math.sin(x + y) * 9;
      stroke(c, "#834731", 1, x, grain, x + 20, grain + 1, x + 69, grain);
    }
  }
}

export function hills(c: Brush) {
  c.fillStyle = "#efce96";
  c.fillRect(-800, -800, 1600, 1600);
  oval(c, "#fff0ba", 84, -81, 23);
  for (const [x, y] of [
    [-105, -163],
    [101, -223],
    [-139, -249],
    [127, -112],
    [-170, -97],
    [173, -92],
  ] as const) {
    oval(c, "#f7dfae", x, y, 74, 4);
    oval(c, "#f7dfae", x - 21, y - 5, 32, 8);
    oval(c, "#f7dfae", x + 12, y - 4, 24, 6);
  }

  for (const [x, y] of [
    [-31, -126],
    [-17, -136],
    [3, -131],
    [-57, -104],
    [-74, -98],
  ] as const) {
    stroke(c, "#63594c", 1.5, x - 4, y - 2, x, y, x + 4, y - 3);
  }

  for (const [i, color] of [
    "#c3b69a",
    "#89a59a",
    "#547d78",
    "#345e56",
  ].entries()) {
    c.fillStyle = color;
    c.beginPath();
    for (let x = -800; x <= 800; x += 4) {
      const y =
        -67 +
        i * 21 +
        13 * Math.sin(x / 39 + i * 2) +
        8 * Math.cos(x / 22) +
        Math.sin(x * 0.7) * 2;
      c.lineTo(x, y);
    }

    c.lineTo(800, 800);
    c.lineTo(-800, 800);
    c.fill();
  }

  for (const side of [-1, 1]) {
    for (let i = 0; i < 8; i++) {
      const x = side * (96 + i * 27);
      const y = -36 + Math.sin(i + side) * 19;
      stroke(c, "#423731", 6, x + side * 9, 65, x + side * 11, y + 32, x, y);
      for (let j = 0; j < 4; j++) {
        const dx = x + Math.cos(j * 4) * 18;
        const dy = y + j * 7;
        stroke(c, "#423731", 3, x + side * 7, dy + 14, dx, dy);
        oval(c, "#25483f", dx, dy, 22, 9);
        oval(c, "#4c7352", dx - 3, dy - 4, 17, 6);
      }
    }
  }
}
