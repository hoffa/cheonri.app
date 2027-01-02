import { streetAtlas } from "./architecture.ts";
import { villageClearance, detailReach } from "./terrain.ts";
import { wilderness } from "./wilderness.ts";
import { riverDetail, understory } from "./ground-detail.ts";
import { road, roadTiles, crossings, elevation } from "./crossings.ts";
import { windowLight, type Pane } from "./window-light";
import { bridgeGeometry } from "./bridge.ts";
import { visibleMotion } from "./motion";
import { occlusionFade, sceneryLayer, sceneryGroup } from "./visibility";
import { breeze } from "./breeze";
import { fixtureBatch } from "./furnishings";
import { scenery, type Season } from "./seasons";
import { grove } from "./trees";
import { paintPond, bankGeometry } from "./pond";
import * as T from "three";
import { houseGeometry, pavilionDeck } from "./hanok";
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
    // Paint the edge softness once into the yard tile.
    c.fillStyle = "#37324c18";
    for (const spread of [0.27, 0.45, 0.61]) {
      const radius = spread * scale;
      c.fillRect(
        b.x - b.halfX + 0.33 * scale - radius,
        b.z - b.halfZ - 0.25 * scale - radius,
        2 * (b.halfX + radius),
        2 * (b.halfZ + radius),
      );
    }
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
    riverDetail(c, river, season, rand);
  }

  for (const tree of trees) {
    if (Math.abs(tree.x - center) < width / 2 + 3 * tree.scale) {
      understory(c, tree, season);
    }
  }

  const texture = new T.CanvasTexture(tile);
  texture.colorSpace = T.SRGBColorSpace;
  texture.generateMipmaps = false;
  texture.minFilter = T.NearestFilter;
  texture.magFilter = T.NearestFilter;

  return texture;
}

function yard(center: number, tint: T.Color, season: Season) {
  const patch = new T.Mesh(
    new T.PlaneGeometry(width, depth),
    new T.MeshBasicMaterial({
      map: yardTexture(season, center),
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
  const street = new T.MeshLambertMaterial({
    vertexColors: true,
    map: streetAtlas(),
  });
  const groundTint = new T.Color();
  const village = new T.Group();
  const details = sceneryGroup();
  group.add(details);
  details.add(village);
  const layer = sceneryLayer(village);
  const tiles = sceneryLayer(details);
  const updateGround = wilderness(tiles, group, solid, groundTint);
  let seasonNow: Season = "spring";
  const centers = roadTiles(width);
  const patches = new Map<number, ReturnType<typeof yard>>();

  function updateYards(player: Direction) {
    for (const center of centers) {
      const near =
        Math.abs(player.x - center) <= width / 2 + detailReach &&
        Math.abs(player.z) <= depth / 2 + detailReach;
      const patch = patches.get(center);
      if (near && !patch) {
        const added = yard(center, pathTint, seasonNow);
        layer.add(added);
        patches.set(center, added);
      } else if (!near && patch) {
        layer.remove(patch);
        patch.material.map?.dispose();
        patch.material.dispose();
        patch.geometry.dispose();
        patches.delete(center);
      }
    }
  }

  for (const c of crossings) {
    const bridge = new T.Mesh(bridgeGeometry(c), solid);
    bridge.position.set(c.x, 0, c.z);
    layer.add(bridge);
  }

  layer.add(new T.Mesh(bankGeometry(), solid));
  const blocks = new Map<number, typeof furnishings>();
  for (const item of furnishings) {
    const key = Math.round(item.x / 24);
    const block = blocks.get(key) ?? [];
    block.push(item);
    blocks.set(key, block);
  }

  const animations: ((seconds: number) => void)[] = [];
  for (const placements of blocks.values()) {
    const { geometry, animate } = fixtureBatch(placements);
    const mesh = new T.Mesh(geometry, street);
    layer.add(mesh);
    if (animate) {
      animations.push((seconds) => {
        if (mesh.visible) {
          animate(seconds);
        }
      });
    }
  }

  const forest = grove(details, solid);
  const windows: ReturnType<typeof windowLight>[] = [];
  const platform = pavilionDeck();
  const buildings = sites.map((site) => {
    if (!models.has(site.style)) {
      const panes: Pane[] = [];
      const geometry = houseGeometry(site.style, panes);
      models.set(site.style, geometry);
      if (panes.length) {
        windows.push(windowLight(geometry, panes));
      }
    }

    const mesh = new T.Mesh(models.get(site.style), street);
    mesh.position.set(site.x, 0, site.z);
    mesh.rotation.y = site.yaw;
    const bounds = layer.add(mesh);
    if (site.style === "jeongja") {
      const floor = new T.Mesh(platform, street);
      floor.position.copy(mesh.position);
      floor.rotation.copy(mesh.rotation);
      layer.add(floor);
    }

    return { mesh, site, bounds, fade: occlusionFade(street) };
  });
  // Short stone flues beside each cottage, with one shared set of smoke puffs.
  const chimney = new T.BoxGeometry(0.46, 1.69, 0.46);
  const brick = new T.MeshLambertMaterial({ color: 0x745b4c });
  const stacks = flues.map((f) => {
    const part = new T.Mesh(chimney, brick);
    part.position.set(f.x, 0.845, f.z);
    village.add(part);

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
  village.add(puffs);
  const wind = breeze();
  group.add(wind.mesh);
  const puff = new T.Object3D();
  let time = 0;

  function updateAmbient(dt: number) {
    time += dt;
    wind.update(time, -group.position.x, -group.position.y, -group.position.z);
    if (!village.visible) {
      return;
    }

    for (const animate of animations) {
      animate(time);
    }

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
  const eye = new T.Vector3(0, 1.08, 0);
  const hit = new T.Vector3();

  function place(player: Direction, camera: T.PerspectiveCamera, dt: number) {
    const y = elevation(player);
    village.visible = villageClearance(player.x, player.z) < detailReach + 16;
    updateYards(player);
    const features = updateGround(player, seasonNow);
    if (features) {
      forest.populate(features);
    }

    group.position.set(-player.x, -y, -player.z);
    sight.origin.set(player.x, 1.08 + y, player.z);
    sight.direction.copy(camera.position).sub(eye).normalize();
    projection.multiplyMatrices(
      camera.projectionMatrix,
      camera.matrixWorldInverse,
    );
    group.updateMatrix();
    projection.multiply(group.matrix);
    frustum.setFromProjectionMatrix(projection);
    forest.reveal(sight, frustum, dt);
    tiles.cull(frustum);
    if (!village.visible) {
      return;
    }

    layer.cull(frustum);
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
        (site.style === "jeongja" || inFront) &&
          sight.intersectBox(bounds, hit) !== null,
        dt,
      );
    }
  }

  function setSeason(season: Season) {
    seasonNow = season;
    for (const patch of patches.values()) {
      const old = patch.material.map;
      patch.material.map = yardTexture(season, patch.position.x);
      old?.dispose();
    }

    forest.setSeason(season);
    wind.change(season, time);
  }

  return {
    village,
    visibleMotion: visibleMotion(frustum),
    lightWindows(strength: number) {
      for (const update of windows) {
        update(strength);
      }
    },
    groundTint,
    pathTint,
    setSeason,
    group,
    place,
    updateAmbient,
  };
}
