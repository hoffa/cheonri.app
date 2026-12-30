import { pond } from "./layout";

// Paint once into the existing courtyard texture, including the stepped stone rim.
export function paintPond(c: CanvasRenderingContext2D) {
  c.save();
  const shoreline = new Path2D();
  for (const { x, z, halfX, halfZ } of pond) {
    shoreline.rect(x - halfX, z - halfZ, 2 * halfX, 2 * halfZ);
  }
  c.lineJoin = "round";
  c.lineWidth = 0.44;
  c.strokeStyle = "#706d57";
  c.stroke(shoreline);
  c.lineWidth = 0.34;
  c.strokeStyle = "#bbb395";
  c.setLineDash([0.35, 0.065]);
  c.stroke(shoreline);
  c.setLineDash([]);
  c.clip(shoreline);
  const water = c.createLinearGradient(0, 3.6, 0, 7.6);
  water.addColorStop(0, "#427e7e");
  water.addColorStop(0.55, "#55a6a6");
  water.addColorStop(1, "#96d1bc");
  for (const b of pond) {
    c.fillStyle = "#21616c";
    c.fillRect(b.x - b.halfX, b.z - b.halfZ, b.halfX * 2, b.halfZ * 2);
  }
  c.fillStyle = water;
  for (const b of pond) {
    c.fillRect(
      b.x - b.halfX + 0.12,
      b.z - b.halfZ + 0.21,
      b.halfX * 2 - 0.24,
      b.halfZ * 2 - 0.32,
    );
  }
  for (let i = 0; i < 66; i++) {
    c.fillStyle = i % 3 ? "#bff3da99" : "#347e87a0";
    c.fillRect(
      1.2 + 3.2 * Math.sin(i * 13),
      3.52 + ((i * 1.731) % 4.2),
      0.14 + (i % 5) * 0.061,
      0.063,
    );
  }
  function pad(x: number, z: number, r: number, flower = false) {
    c.fillStyle = "#33737a";
    c.beginPath();
    c.arc(x, z + 0.09, r, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = flower ? "#6c963d" : "#89af50";
    c.beginPath();
    c.moveTo(x, z);
    c.arc(x, z, r, 0.48, 6.2);
    c.fill();
    if (flower) {
      c.fillStyle = "#de6183";
      c.fillRect(x - 0.19, z - 0.09, 0.38, 0.17);
      c.fillStyle = "#ffc4cd";
      c.fillRect(x - 0.096, z - 0.23, 0.19, 0.32);
      c.fillRect(x - 0.2, z - 0.14, 0.4, 0.12);
      c.fillStyle = "#ffdf72";
      c.fillRect(x - 0.08, z - 0.08, 0.16, 0.1);
    }
  }
  pad(-1.3, 5, 0.29, true);
  pad(-0.86, 4.56, 0.22);
  pad(-1.5, 5.55, 0.18);
  pad(2.3, 4.21, 0.24, true);
  pad(2.8, 4.26, 0.16);
  pad(3.4, 6.22, 0.32, true);
  pad(3.8, 5.8, 0.16);
  pad(2.94, 6.61, 0.21);
  pad(0.4, 7.17, 0.23);
  pad(0.1, 6.99, 0.13);
  c.restore();
}
