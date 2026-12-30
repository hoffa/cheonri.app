import { road, roadTiles, crossings, elevation } from "./crossings.ts";
import { bridgeGeometry } from "./bridge.ts";
import { visibleMotion } from "./motion";
import { occlusionFade } from "./visibility";
import { breeze } from "./breeze";
import { fixtureGeometry } from "./furnishings";
import { scenery, type Season } from "./seasons";
import { grove } from "./trees";
import { paintPond, bankGeometry } from "./pond";
import * as T from "three";
import { houseGeometry } from "./hanok";
import { furnishings, sites, houses, flues, trees, type Style } from "./layout";
import type { Direction } from "./walk";

const width = 96;
const depth = 36;
function yardTexture(season: Season, center: number) {
  const palette = scenery[season];
  const tile = document.createElement("canvas");
  const pixelsPerMetre = 16;
  tile.height = depth * pixelsPerMetre;
  tile.width = width * pixelsPerMetre;
  const c = tile.getContext("2d");
  if (!c) {
    throw new Error("Canvas 2D is unavailable");
  }
  let seed = 21;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  c.translate(tile.width / 2 - center * pixelsPerMetre, tile.height / 2);
  c.scale(pixelsPerMetre, pixelsPerMetre);
  c.fillStyle = palette.path;
  c.beginPath();
  c.ellipse(0, -0.5, 7.44, 5.54, 0, 0, Math.PI * 2);
  c.fill();
  for (let i = 0; i < 1400; i++) {
    const a = rand() * Math.PI * 2;
    c.fillRect(
      7.1 * Math.cos(a) + rand() * 0.7 - 0.35,
      5.2 * Math.sin(a) + rand() * 0.5 - 0.75,
      0.24,
      0.21,
    );
  }
  // Narrow paths fan out from the packed earth into the gardens.
  c.strokeStyle = palette.path;
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(road.west, road.z);
  c.lineTo(road.east, road.z);
  c.lineWidth = road.width;
  c.stroke();
  c.lineWidth = 2.1;
  for (const x of road.clearings) {
    c.beginPath();
    c.ellipse(x, road.z, 7, 3.34, 0, 0, 2 * Math.PI);
    c.fill();
  }
  for (const house of sites) {
    c.beginPath();
    c.moveTo(house.x, road.z);
    c.lineTo(house.x, house.z);
    c.stroke();
  }
  c.beginPath();
  c.moveTo(0, 3);
  c.bezierCurveTo(-0.25, 5, -3.6, 6.3, -4.55, 9.4);
  c.stroke();
  c.globalCompositeOperation = "source-atop";
  for (let i = 0; i < 17500; i++) {
    c.fillStyle = i % 2 ? "#eed2a054" : "#9165453a";
    c.fillRect(
      center + rand() * width - width / 2,
      rand() * 22 - 10,
      rand() * 0.22 + 0.07,
      0.081,
    );
  }
  c.globalCompositeOperation = "source-over";
  for (const b of [...sites, ...furnishings]) {
    const scale = "kind" in b ? 0.32 : 1;
    c.fillStyle = "#3e2a2144";
    c.fillRect(
      b.x - b.halfX - 0.22 * scale,
      b.z - b.halfZ - 0.92 * scale,
      b.halfX * 2 + 1.1 * scale,
      b.halfZ * 2 + 1.34 * scale,
    );
  }
  // Worn stepping stones leading up to each veranda.
  for (const b of sites) {
    c.save();
    c.translate(b.x, b.z);
    c.rotate(-b.yaw);
    for (let j = 0; j < 3; j++) {
      const z = houses[b.style].depth / 2 + 0.72 + j * 0.57;
      const x = j % 2 ? 0.16 : -0.11;
      c.fillStyle = "#9f8666";
      c.fillRect(x - 0.49, z, 0.98, 0.45);
      c.fillStyle = j % 2 ? "#c3ad8f" : "#cebaa1";
      c.fillRect(x - 0.49, z - 0.06, 0.98, 0.42);
      c.fillStyle = "#e0c8a5";
      c.fillRect(x - 0.4, z, 0.49, 0.06);
    }
    c.restore();
  }
  for (let j = 0; j < 10; j++) {
    const x = 0.27 - j * 0.46 + Math.sin(j * 0.67) * 0.21;
    const z = 3.2 + j * 0.59;
    c.fillStyle = "#9c8463";
    c.fillRect(x - 0.48, z, 0.92, 0.45);
    c.fillStyle = j % 2 ? "#c3ad8f" : "#cebaa1";
    c.fillRect(x - 0.48, z - 0.07, 0.92, 0.43);
  }
  paintPond(c, season);
  for (const river of crossings) {
    const left = river.x - river.span / 2;
    const top = river.z - river.bankLength / 2;
    c.fillStyle = season === "winter" ? "#84afb3" : "#438a89";
    c.fillRect(left, top, river.span, river.bankLength);
    for (const side of [-1, 1]) {
      const bank = river.x + (side * river.span) / 2;
      for (let i = 0; i < river.bankLength * 2; i++) {
        const z = top + i / 2;
        c.fillStyle = "#73af9c";
        c.fillRect(bank - side * 1.7, z, side * (1.7 + rand() * 0.65), 0.51);
        c.fillStyle = i % 3 ? "#887f72" : "#ada08a";
        c.fillRect(bank - 0.42, z, 0.6 + rand() * 0.4, 0.48);
      }
    }
    for (let i = 0; i < 290; i++) {
      c.fillStyle = i % 4 === 0 ? "#cde2c6" : "#66a9a4";
      c.fillRect(
        left + 1 + rand() * (river.span - 2),
        top + rand() * (river.bankLength - 1),
        0.07,
        0.15 + rand() * 0.46,
      );
    }
    c.fillStyle = "#17383475";
    c.fillRect(
      left,
      river.z - river.width / 2 - 0.45,
      river.span,
      river.width + 0.5,
    );
  }
  for (const t of trees) {
    c.save();
    c.translate(t.x, t.z);
    c.scale(t.scale, t.scale);
    c.fillStyle = "#35452644";
    c.beginPath();
    c.ellipse(0.25, -0.23, 1.54, 1.15, 0, 0, 2 * Math.PI);
    c.fill();
    for (let i = 0; i < 38; i++) {
      c.fillStyle = t.species === "plum" ? palette.litter : "#5a793f";
      c.fillRect(
        1.65 * Math.cos(i * 4.3),
        1.34 * Math.sin(i * 3.44),
        0.11,
        0.09,
      );
    }
    c.restore();
  }
  const texture = new T.CanvasTexture(tile);
  texture.colorSpace = T.SRGBColorSpace;
  texture.generateMipmaps = false;
  texture.minFilter = T.NearestFilter;
  texture.magFilter = T.NearestFilter;
  return texture;
}
function yard(center: number, tint: T.Color) {
  const patch = new T.Mesh(
    new T.PlaneGeometry(width, depth),
    new T.MeshBasicMaterial({
      map: yardTexture("spring", center),
      transparent: true,
      depthWrite: false,
    }),
  );
  patch.rotation.x = -Math.PI / 2;
  patch.material.color = tint;
  patch.position.set(center, 0.005, 0);
  patch.renderOrder = -1;
  return patch;
}

export function courtyard() {
  const group = new T.Group();
  const pathTint = new T.Color();
  const models = new Map<Style, T.BufferGeometry>();
  const solid = new T.MeshLambertMaterial({ vertexColors: true });
  // Long village blocks have loose bounding spheres. Test their boxes
  // alongside houses using the same local frustum as the trees.
  const sceneryMeshes: { mesh: T.Mesh; bounds: T.Box3 }[] = [];
  function placeStatic(mesh: T.Mesh) {
    group.add(mesh);
    mesh.frustumCulled = false;
    const bounds = new T.Box3().setFromObject(mesh);
    sceneryMeshes.push({ mesh, bounds });
    return bounds;
  }
  const patches = roadTiles(width).map((center) => {
    const patch = yard(center, pathTint);
    placeStatic(patch);
    return patch;
  });
  for (const c of crossings) {
    const bridge = new T.Mesh(bridgeGeometry(c), solid);
    bridge.position.set(c.x, 0, c.z);
    placeStatic(bridge);
  }
  placeStatic(new T.Mesh(bankGeometry(), solid));
  const blocks = new Map<number, typeof furnishings>();
  for (const item of furnishings) {
    const key = Math.round(item.x / 24);
    const block = blocks.get(key) ?? [];
    block.push(item);
    blocks.set(key, block);
  }
  for (const placements of blocks.values()) {
    placeStatic(new T.Mesh(fixtureGeometry(placements), solid));
  }
  const forest = grove(group, solid);
  const buildings = sites.map((site) => {
    if (!models.has(site.style)) {
      models.set(site.style, houseGeometry(site.style));
    }
    const mesh = new T.Mesh(models.get(site.style), solid);
    mesh.position.set(site.x, 0, site.z);
    mesh.rotation.y = site.yaw;
    const bounds = placeStatic(mesh);
    return { mesh, site, bounds, fade: occlusionFade(solid) };
  });
  // Short stone flues beside each cottage, with one shared set of smoke puffs.
  const chimney = new T.BoxGeometry(0.46, 1.69, 0.46);
  const brick = new T.MeshLambertMaterial({ color: 0x745b4c });
  const stacks = flues.map((f) => {
    const part = new T.Mesh(chimney, brick);
    part.position.set(f.x, 0.845, f.z);
    group.add(part);
    return part;
  });
  const puffs = new T.InstancedMesh(
    new T.IcosahedronGeometry(1),
    new T.MeshBasicMaterial({
      color: 0xfff5e5,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
    }),
    stacks.length * 5,
  );
  group.add(puffs);
  const wind = breeze();
  group.add(wind.mesh);
  const puff = new T.Object3D();
  let time = 0;
  function updateAmbient(dt: number) {
    time += dt;
    wind.update(time, -group.position.x);
    stacks.forEach(({ position }, i) => {
      for (let j = 0; j < 5; j++) {
        const age = (time * 0.275 + i * 0.37 + j * 0.2) % 1;
        puff.position.set(
          position.x + age * age * 1.36,
          1.73 + age * 2.91,
          position.z + age * 0.24 * Math.sin(time + i + age * 4),
        );
        puff.scale.setScalar(0.066 + 0.224 * Math.sin(Math.PI * age));
        puff.updateMatrix();
        puffs.setMatrixAt(i * 5 + j, puff.matrix);
      }
    });
    puffs.instanceMatrix.needsUpdate = true;
  }
  updateAmbient(0);
  puffs.computeBoundingSphere();
  if (puffs.boundingSphere) {
    puffs.boundingSphere.radius += 4;
  }
  const frustum = new T.Frustum();
  const projection = new T.Matrix4();
  const sight = new T.Ray();
  const hit = new T.Vector3();
  function place(player: Direction, camera: T.Camera, dt: number) {
    const y = elevation(player);
    group.position.set(-player.x, -y, -player.z);
    sight.origin.set(player.x, 1.08 + y, player.z);
    camera.getWorldDirection(sight.direction).negate();
    projection.multiplyMatrices(
      camera.projectionMatrix,
      camera.matrixWorldInverse,
    );
    group.updateMatrix();
    projection.multiply(group.matrix);
    frustum.setFromProjectionMatrix(projection);
    forest.reveal(sight, frustum, dt);
    for (const { mesh, bounds } of sceneryMeshes) {
      mesh.visible = frustum.intersectsBox(bounds);
    }
    for (const { mesh, bounds, site, fade } of buildings) {
      if (!mesh.visible) {
        mesh.material = fade(false, dt);
        continue;
      }
      // A roof overhang may include the player even when the house is behind them.
      const inFront =
        (site.x - player.x) * sight.direction.x +
          (site.z - player.z) * sight.direction.z >
        0;
      mesh.material = fade(
        inFront && sight.intersectBox(bounds, hit) !== null,
        dt,
      );
    }
  }
  function setSeason(season: Season) {
    for (const patch of patches) {
      const old = patch.material.map;
      patch.material.map = yardTexture(season, patch.position.x);
      old?.dispose();
    }
    forest.setSeason(season);
    wind.change(season, time);
  }
  return {
    visibleMotion: visibleMotion(frustum),
    pathTint,
    setSeason,
    group,
    place,
    updateAmbient,
  };
}
