import * as T from "three";

type Ring = [
  y: number,
  width: number,
  depth: number,
  tint: number,
  x?: number,
  z?: number,
];

// Stack elliptical sections from bottom to top. A zero radius closes a tip.
export function loft(rows: Ring[], sides = 12) {
  const points: number[] = [];
  const colors: number[] = [];
  const uv: number[] = [];
  const indices: number[] = [];
  for (const [j, [y, w, d, tint, x = 0, z = 0]] of rows.entries()) {
    const c = new T.Color(tint);
    for (let i = 0; i <= sides; i++) {
      const angle = (i * 2 * Math.PI) / sides;
      points.push(x + w * Math.sin(angle), y, z + d * Math.cos(angle));
      colors.push(c.r, c.g, c.b);
      uv.push(i / sides, j / (rows.length - 1));
      if (j > 0 && i < sides) {
        const a = (j - 1) * (sides + 1) + i;
        const b = a + sides + 1;
        indices.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
  }

  const g = new T.BufferGeometry();
  g.setIndex(indices);
  g.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  const n = g.getAttribute("normal");
  for (let i = 0; i < n.count; i += sides + 1) {
    const v = new T.Vector3()
      .fromBufferAttribute(n, i)
      .add(new T.Vector3().fromBufferAttribute(n, i + sides))
      .normalize();
    n.setXYZ(i, v.x, v.y, v.z);
    n.setXYZ(i + sides, v.x, v.y, v.z);
  }

  return g;
}
