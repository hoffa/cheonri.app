import * as T from "three";
// Append rigid parts to one colored mesh. Houses and trees reuse the result.
export const cube = new T.BoxGeometry().toNonIndexed();
export class Model {
  vertices: number[] = [];
  colors: number[] = [];
  add(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    tint: number,
    shape = cube,
  ) {
    const color = new T.Color(tint);
    const p = shape.getAttribute("position");
    for (let i = 0; i < p.count; i++) {
      this.vertices.push(
        x + w * p.getX(i),
        y + h * p.getY(i),
        z + d * p.getZ(i),
      );
      this.colors.push(color.r, color.g, color.b);
    }
  }

  finish() {
    const geometry = new T.BufferGeometry();
    geometry.setAttribute(
      "position",
      new T.Float32BufferAttribute(this.vertices, 3),
    );
    geometry.setAttribute(
      "color",
      new T.Float32BufferAttribute(this.colors, 3),
    );
    geometry.computeVertexNormals();

    return geometry;
  }
}
