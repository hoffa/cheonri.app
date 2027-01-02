import { paintTemple } from "./temple-ground.ts";
import { inCourt, courtPines } from "./content/temple.ts";
import { distance } from "./paths.ts";
import * as T from "three";
import {
  tileRadius,
  tileSize,
  heightAt,
  riverX,
  villageClearance,
} from "./terrain.ts";
import { paths } from "./trails.ts";
import { cellSize, seedFor, feature, type Feature } from "./landscape.ts";

import { summit, river } from "./content/landscape.ts";
import type { sceneryLayer } from "./visibility.ts";

import { groundMesh, terrainMaterial } from "./ground-mesh.ts";
import { worldStream } from "./world-stream.ts";
import { scenery, type Season } from "./seasons.ts";
import { Model } from "./model.ts";
import { understory } from "./ground-detail.ts";
import { field } from "./field.ts";
import type { Direction } from "./walk.ts";

const stone = new T.IcosahedronGeometry(0.5);

function paint(
  left: number,
  top: number,
  base: HTMLCanvasElement,
  season: Season,
  features: Feature[],
) {
  const tile = document.createElement("canvas");
  const scale = 8;
  tile.width = scale * tileSize;
  tile.height = tile.width;
  const ctx = tile.getContext("2d");
  if (!ctx) {
    throw new Error("Missing terrain canvas");
  }

  const snow = season === "winter";
  ctx.imageSmoothingEnabled = false;
  for (let j = 0; j < tileSize; j += 16) {
    for (let i = 0; i < tileSize; i += 16) {
      ctx.drawImage(base, i * scale, j * scale, 16 * scale, 16 * scale);
    }
  }

  ctx.scale(scale, scale);
  ctx.translate(-left, -top);
  // Strata and vegetation are determined by the land, even beyond the paths.
  for (let x = left; x < left + tileSize; x += 2) {
    for (let z = top; z < top + tileSize; z += 2) {
      const y = heightAt(x, z);
      if (y > 380) {
        ctx.fillStyle = snow ? "#ffffff" : "#988983";
        ctx.globalAlpha = Math.min(0.84, (y - 380) / 300);
        ctx.fillRect(x, z, 2, 2);
      }
    }
  }

  ctx.globalAlpha = 1;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  for (const path of paths) {
    ctx.beginPath();
    for (const { a, b } of path.spans) {
      if (
        Math.max(a.x, b.x) < left - 3 ||
        Math.min(a.x, b.x) > left + tileSize + 3 ||
        Math.max(a.z, b.z) < top - 3 ||
        Math.min(a.z, b.z) > top + tileSize + 3
      ) {
        continue;
      }

      ctx.moveTo(a.x, a.z);
      ctx.lineTo(b.x, b.z);
    }

    ctx.strokeStyle = snow ? "#faffff" : "#a18d61";
    ctx.lineWidth = 3.35;
    ctx.stroke();
    ctx.strokeStyle = snow ? "#afc7d7" : scenery[season].path;
    ctx.lineWidth = 2.92;
    ctx.stroke();
    // Stones are spaced from a fixed origin so adjacent cells agree.
    for (const { a, size, dx, dz } of path.spans) {
      if (
        a.x < left - size ||
        a.x > left + tileSize + size ||
        a.z < top - size ||
        a.z > top + tileSize + size
      ) {
        continue;
      }

      for (let t = 0; t < size; t += 0.75) {
        const x = a.x + dx * t;
        const z = a.z + dz * t;
        if (
          x < left - 2 ||
          x > left + tileSize + 2 ||
          z < top - 2 ||
          z > top + tileSize + 2
        ) {
          continue;
        }

        ctx.save();
        ctx.translate(x, z);
        ctx.rotate(Math.atan2(dz, dx));
        if (heightAt(x, z) > 485 && Math.sin(t / 10) > -0.4) {
          ctx.fillStyle = snow ? "#f9fbfc" : "#aa9a84";
          ctx.fillRect(-0.28, -1.23, 0.58, 2.46);
          ctx.fillStyle = snow ? "#d0dfe9" : "#897869";
          ctx.fillRect(0.24, -1.23, 0.1, 2.46);
        } else {
          ctx.fillStyle = snow ? "#93aebf" : "#b39a78";
          ctx.fillRect(-0.12, Math.sin(t * 4) * 0.25, 0.26, 0.17);
          ctx.fillStyle = snow ? "#eff6ff" : "#f0d6a6";
          ctx.fillRect(0.26, Math.sin(t) * 1.25, 0.23, 0.12);
        }

        ctx.restore();
      }
    }
  }

  const reach = river.bend + river.halfWidth;
  if (left < river.x + reach && left + tileSize > river.x - reach) {
    for (let z = top; z < top + tileSize; z += 0.25) {
      if (z >= -river.bankLength / 2 && z < river.bankLength / 2) {
        continue;
      }

      const x = riverX(z);
      ctx.fillStyle = snow ? "#bdd8e2" : "#70b6a2";
      ctx.fillRect(x - river.halfWidth, z, river.halfWidth * 2, 0.25);
      ctx.fillStyle = snow ? "#81acbf" : "#34797b";
      ctx.fillRect(
        x - river.halfWidth + 1 + 0.52 * Math.sin(z),
        z,
        river.halfWidth * 2 - 2,
        0.25,
      );
      ctx.fillStyle = "#dbfaf5aa";
      ctx.fillRect(x + Math.sin(z * 18) * 4, z, 0.48, 0.13);
    }
  }

  paintTemple(ctx, left, top, season);

  for (const p of features) {
    if (p.kind === "rock") {
      continue;
    }

    understory(
      ctx,
      { ...p, species: p.kind, halfX: p.radius, halfZ: p.radius, yaw: 0 },
      season,
    );
  }

  const texture = new T.CanvasTexture(tile);
  texture.colorSpace = T.SRGBColorSpace;
  texture.generateMipmaps = false;
  texture.minFilter = T.NearestFilter;
  texture.magFilter = T.NearestFilter;

  return texture;
}

function details(
  left: number,
  top: number,
  features: Feature[],
  season: Season,
) {
  const m = new Model();
  const snow = season === "winter";
  for (const p of features) {
    if (p.kind !== "rock") {
      continue;
    }

    const { x, y, z, scale: s } = p;
    m.add(x, y, z, 1.95 * s, 2.9 * s, 1.8 * s, 0x746e6a, stone);
    m.add(
      x,
      y + 0.81 * s,
      z,
      1.44 * s,
      1.38 * s,
      1.34 * s,
      snow ? 0xfafcff : 0xa69c86,
      stone,
    );
  }

  if (
    left <= summit.x &&
    summit.x < left + tileSize &&
    top <= summit.z - 2.8 &&
    summit.z - 2.8 < top + tileSize
  ) {
    for (let k = 0; k < 9; k++) {
      const w = 2 - k * 0.19;
      m.add(
        summit.x + 0.08 * Math.sin(k),
        heightAt(summit.x, summit.z) + 0.09 + 0.21 * k,
        summit.z - 2.8,
        w,
        0.49,
        w * 0.9,
        k % 2 ? 0x918272 : 0x605959,
        stone,
      );
    }
  }

  const rand = seedFor(left, top);
  for (let k = 0; k < 40; k++) {
    const x = left + rand() * tileSize;
    const z = top + rand() * tileSize;
    if (
      inCourt(x, z) ||
      villageClearance(x, z) < 2 ||
      Math.abs(x - riverX(z)) < river.halfWidth + 0.5
    ) {
      continue;
    }

    const y = heightAt(x, z);
    const flowering = distance({ x, z }, { x: -1130, z: -590 }) < 95;
    const w = flowering ? 0.85 : 0.32;
    const leaf = flowering ? scenery[season].plum[1] : 0x63834b;
    m.add(x, y, z, w, 0.65 * w, w, snow ? 0xf3f9ff : leaf, stone);
  }

  return m.vertices.length ? m.finish() : undefined;
}

export function wilderness(
  group: ReturnType<typeof sceneryLayer>,
  surfaces: T.Group,
  solid: T.MeshLambertMaterial,
  tint: T.Color,
) {
  let base = field("spring");
  let current: Season = "spring";
  const loaded = new Set<Feature[]>();
  let changed = false;
  const stream = worldStream(
    { radius: { x: tileRadius, z: tileRadius }, contains: () => true },
    (i, j, season: Season) => {
      const left = i * tileSize - tileSize / 2;
      const top = j * tileSize - tileSize / 2;
      const features: Feature[] = [];
      for (let x = left; x < left + tileSize; x += cellSize) {
        for (let z = top; z < top + tileSize; z += cellSize) {
          const p = feature(x / cellSize, z / cellSize);
          if (p) {
            features.push(p);
          }
        }
      }

      for (const p of courtPines) {
        if (
          p.x >= left &&
          p.x < left + tileSize &&
          p.z >= top &&
          p.z < top + tileSize
        ) {
          features.push({ ...p, y: heightAt(p.x, p.z) });
        }
      }

      const material = terrainMaterial(
        tint,
        paint(left, top, base, season, features),
      );
      const ground = new T.Mesh(groundMesh(left, top, season), material);
      group.add(ground, surfaces);
      const geometry = details(left, top, features, season);
      const props = geometry ? new T.Mesh(geometry, solid) : undefined;
      if (props) {
        group.add(props);
      }

      loaded.add(features);
      changed = true;

      return { ground, props, features };
    },
    ({ ground, props, features }) => {
      loaded.delete(features);
      changed = true;
      group.remove(ground);
      ground.geometry.dispose();
      ground.material.map?.dispose();
      ground.material.dispose();
      if (props) {
        group.remove(props);
      }

      props?.geometry.dispose();
    },
  );

  return (p: Direction, season: Season) => {
    if (current !== season) {
      current = season;
      base = field(season);
    }

    stream.update(
      Math.round(p.x / tileSize),
      Math.round(p.z / tileSize),
      season,
    );
    if (!changed) {
      return;
    }

    changed = false;

    return [...loaded].flat();
  };
}
