import * as T from "three";
import { sewing, stitch, stitches } from "../simulation/sewing";
import type { Point } from "../simulation/point";
import { formats } from "../locales/format";
import type { Language } from "../locales";
import { workshopText as labels } from "../locales/story/workshop";
import { wood, oval, stroke, type Activity } from "./paint";
import { parts } from "./parts";

const tilt = 0.36;
const vertical = Math.cos(tilt);

function onCloth(p: Point) {
  return { x: p.x, y: p.y / vertical };
}

function fabric() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const c = canvas.getContext("2d");
  if (!c) {
    throw new Error("Missing fabric context");
  }

  c.scale(512 / 210, 512 / 210);
  c.translate(105, 105);
  c.fillStyle = "#29425b";
  c.fillRect(-105, -105, 210, 210);
  for (let i = -105; i <= 105; i += 3) {
    stroke(c, "#314e67", 0.7, i, -105, i, 105);
    stroke(c, "#243952", 0.6, -105, i, 105, i);
  }

  c.strokeStyle = "#c9b478";
  c.lineWidth = 1;
  c.setLineDash([3, 2]);
  c.beginPath();
  c.arc(0, 0, 97, 0, Math.PI * 2);
  c.stroke();
  for (let i = 0; i < stitches; i++) {
    const a = stitch(i);
    const b = stitch(i + 1);
    stroke(c, "#c5cbd1", 1.4, a.x, a.y, (a.x + b.x) * 0.5, (a.y + b.y) * 0.5);
  }

  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;

  return map;
}

export function embroidery(lang: Language): Activity {
  const game = sewing();
  const kit = parts();
  const camera = new T.OrthographicCamera(-150, 150, 150, -150, 1, 900);
  camera.position.z = 400;
  const hoop = new T.Group();
  hoop.rotation.x = -tilt;
  kit.scene.add(hoop);
  const silk = kit.mesh(hoop, new T.CircleGeometry(105, 80), 0xffffff, 0, 0, 0);
  silk.material.map = kit.keep(fabric());
  silk.material.specular.setHex(0x080808);

  function rim(r: number, width: number, z: number, tint: number) {
    kit.mesh(hoop, new T.TorusGeometry(r, width, 10, 80), tint, 0, 0, z);
  }

  rim(109, 7, -7, 0x7d4025);
  rim(109, 6, 0, 0xce8141);
  rim(109, 1.2, 5.8, 0xffcc78);
  rim(103, 1.4, 2, 0x8b4525);
  const petals = kit.segments(hoop, 40);
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5;
    const x = Math.sin(a);
    const y = Math.cos(a);
    petals.add(
      new T.Vector3(0, 0, 0.5),
      new T.Vector3(18 * x, 18 * y, 1),
      0.95,
      0xf8bd61,
    );
    petals.add(
      new T.Vector3(18 * x, 18 * y, 0),
      new T.Vector3(18 * x, 18 * y, 3),
      2,
      0xffdd85,
    );
  }

  kit.mesh(hoop, new T.SphereGeometry(7, 12, 8), 0xe47257, 0, 0, 1);
  // Extra skeins lie beyond the hoop on the worktable.
  for (const [i, color] of [0xe97465, 0xf5bc56, 0x649482].entries()) {
    const spool = new T.Group();
    kit.scene.add(spool);
    spool.position.set(-180 - i * 16, 60 - i * 52, 0);
    spool.rotation.set(0.33, 0.1, 1 + i * 0.25);
    kit.mesh(spool, new T.CylinderGeometry(14, 14, 51, 16), color, 0, 0, 0);
    for (const sign of [-1, 1]) {
      kit.mesh(
        spool,
        new T.CylinderGeometry(17, 17, 4, 16),
        0xc18653,
        0,
        sign * 26,
        0,
      );
    }
  }

  const yarn = kit.segments(hoop, stitches * 3);
  const needle = kit.segments(hoop, 10);
  const guide = kit.mesh(
    hoop,
    new T.TorusGeometry(5, 1.8, 6, 16),
    0xffce50,
    0,
    0,
    3,
  );
  const knot = kit.mesh(
    hoop,
    new T.SphereGeometry(2.6, 8, 6),
    0xfff5bb,
    0,
    0,
    3,
  );
  let sewn = 0;

  function update() {
    while (sewn < game.thread.length) {
      const a = game.thread[sewn - 1] ?? stitch(0);
      const b = game.thread[sewn];
      if (!b) {
        break;
      }

      const first = new T.Vector3(a.x, -a.y, 0);
      const last = new T.Vector3(b.x, -b.y, 0);
      const left = first.clone().lerp(last, 0.22);
      left.z = 2;
      const right = first.clone().lerp(last, 0.78);
      right.z = 2;
      yarn.add(first, left, 1.9, 0xcd5450);
      yarn.add(left, right, 2, 0xff9585);
      yarn.add(right, last, 1.9, 0xe56e62);
      sewn++;
    }

    needle.clear();
    guide.visible = sewn < stitches;
    knot.visible = guide.visible;
    if (!guide.visible) {
      return;
    }

    const next = stitch(sewn);
    guide.position.set(next.x, -next.y, 3);
    knot.position.copy(guide.position);
    const tip = game.needle ?? next;
    const lift = game.needle
      ? Math.min(8, Math.hypot(tip.x - next.x, tip.y - next.y))
      : 1;
    const p = new T.Vector3(tip.x, -tip.y - lift * Math.tan(tilt), lift);
    const end = p.clone().add(new T.Vector3(24 - tip.x * 0.15, 22, 18));
    const eye = end.clone().lerp(p, 0.09);
    needle.add(p, end, 1.1, 0xfbf3db);
    needle.add(eye, end, 1.9, 0xc5b8a6);
    const bead = eye.clone().add(new T.Vector3(9, -12, -6));
    const anchor = game.thread[sewn - 1] ?? stitch(0);
    const root = new T.Vector3(anchor.x, -anchor.y, 1);
    const curve = new T.QuadraticBezierCurve3(
      eye,
      bead.clone().add(new T.Vector3(5, -19, 6)),
      root,
    );
    const path = curve.getPoints(8);
    path.forEach((v, i) => {
      const prev = path[i - 1];
      if (prev) {
        needle.add(prev, v, 0.95, 0xff8273);
      }
    });
  }

  return {
    heading: () => labels.sewing[lang],
    progress: () => formats[lang].progress(game.thread.length, stitches),
    hint: () => labels.trace[lang],
    result: () =>
      game.thread.length === stitches
        ? formats[lang].progress(game.score, 100)
        : undefined,
    down(p) {
      game.down(onCloth(p));
    },

    move(p) {
      game.move(onCloth(p));
    },

    up(p) {
      game.up(onCloth(p));
    },
    cancel: game.cancel,
    backdrop(c) {
      wood(c, -800);
      oval(c, "#582f28", 4, 10, 118, 110);
      for (let i = 0; i < 3; i++) {
        oval(c, "#633729", -176 - i * 16, -52 + i * 52, 31, 17);
      }
    },

    render(renderer, background, scale) {
      const { width, height } = renderer.domElement;
      camera.right = width / (2 * scale);
      camera.left = -camera.right;
      camera.top = height / (2 * scale);
      camera.bottom = -camera.top;
      camera.updateProjectionMatrix();
      kit.scene.background = background;
      update();
      renderer.render(kit.scene, camera);
    },
    dispose: () => {
      kit.dispose();
    },
  };
}
