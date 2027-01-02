import * as T from "three";
import {
  archery,
  arrows,
  targetRadius,
  trajectory,
  type Shot,
} from "../simulation/archery";
import { formats } from "../locales/format";
import type { Language } from "../locales";
import { workshopText as labels } from "../locales/story/workshop";
import { hills, type Activity } from "./paint";
import { parts } from "./parts";

const focal = 300;
const distance = 1000;
const unit = distance / focal;
const v = (x: number, y: number, z: number) => new T.Vector3(x, y, z);

function position(shot: Shot, t: number) {
  const p = trajectory(shot, t);

  return v(p.x * unit, -p.y * unit, p.z);
}

export function range(lang: Language): Activity {
  const game = archery();
  const kit = parts();
  const { scene, mesh, segments } = kit;
  const camera = new T.PerspectiveCamera(50, 1, 2, 8000);
  camera.position.z = distance;
  const grass = mesh(
    scene,
    new T.PlaneGeometry(9000, 6000),
    0x849d54,
    0,
    -275,
    -1800,
  );
  grass.rotation.x = -Math.PI / 2;
  const shade = mesh(
    scene,
    new T.CircleGeometry(1, 32),
    0x496742,
    35,
    -272,
    -80,
  );
  shade.rotation.x = -Math.PI / 2;
  shade.scale.set(306, 157, 1);
  const props = segments(scene, 260);
  for (const side of [-1, 1]) {
    props.add(v(103 * side, -80, -40), v(180 * side, -275, 14), 14, 0x693d24);
    props.add(v(103 * side, -80, -40), v(137 * side, -275, -140), 12, 0x874c2f);
    for (let i = 0; i < 9; i++) {
      const x = side * (460 + i * 188);
      props.add(v(x, -275, -520), v(x, -105, -520), 12, 0x714632);
    }

    for (const y of [-145, -218]) {
      props.add(v(side * 430, y, -520), v(side * 2010, y, -520), 11, 0x985e38);
    }
  }

  for (let i = 0; i < 70; i++) {
    const x = Math.sin(i * 17) * 1200;
    const z = 700 - ((i * 53) % 1450);
    const color = i % 3 ? 0x667d40 : 0xc7a955;
    props.add(v(x, -276, z), v(x + 6, -254, z), 3, color);
    props.add(v(x, -276, z), v(x - 11, -262, z), 3, color);
  }

  const pole = v(-294, 238, -25);
  props.add(v(-294, -275, -25), pole, 6, 0x613929);
  mesh(scene, new T.SphereGeometry(12, 8, 6), 0xf5bd55, pole.x, pole.y, pole.z);
  const flag = new T.PlaneGeometry(1, 1);
  const pennant = mesh(scene, flag, 0xc03623, 0, 0, 0);
  pennant.material.side = T.DoubleSide;
  const cloth = flag.getAttribute("position");
  pennant.frustumCulled = false;
  const bale = mesh(
    scene,
    new T.CylinderGeometry(218, 218, 74, 48),
    0xbd823f,
    0,
    0,
    -38,
  );
  bale.rotation.x = Math.PI / 2;
  mesh(scene, new T.TorusGeometry(208, 7, 6, 48), 0x744629, 0, 0, 0);
  const colors = [
    0xfff1cc, 0xfff1cc, 0x273435, 0x273435, 0x286286, 0x286286, 0xba402d,
    0xba402d, 0xffb832, 0xffcf52,
  ];
  colors.forEach((color, i) => {
    const radius = unit * targetRadius * (1 - i / 10);
    mesh(scene, new T.CircleGeometry(radius, 48), color, 0, 0, i * 0.45);
    mesh(
      scene,
      new T.TorusGeometry(radius, 1.7, 4, 48),
      0x533d2b,
      0,
      0,
      i * 0.45 + 1,
    );
  });

  const bow = segments(scene, 60);
  const shafts = segments(scene, arrows * 10);
  const cross = segments(scene, 10);

  function arrow(tip: T.Vector3, tail: T.Vector3) {
    const head = tip.clone().lerp(tail, 0.08);
    const feather = tail.clone().lerp(tip, 0.21);
    shafts.add(head, tail, 1.65, 0xa76232);
    shafts.add(tip, head, 2.2, 0x293436);
    shafts.add(feather, feather.clone().lerp(tip, 0.05), 2, 0xb83321);
    for (const side of [-1, 1]) {
      const end = tail.clone().lerp(tip, 0.04);
      end.x += 4 * side;
      end.y += 2 * side;
      shafts.add(end, feather, 1.35, 0xfff1ca);
    }
  }

  function drawBow() {
    bow.clear();
    cross.clear();
    if (game.shots.length === arrows) {
      return;
    }

    const sight = game.sight();
    const raised = game.drawing ? 0 : 23;
    const hold = v(-43, -50 - raised, 780);
    const nock = v(-7, -32 - raised, 872 + game.draw * 60);
    if (game.drawing) {
      hold.x += sight.x * 0.13;
      hold.y -= sight.y * 0.12;
      nock.x -= sight.x * 0.035;
      nock.y += sight.y * 0.035;
    }

    for (const side of [-1, 1]) {
      let prev = hold.clone();
      for (let i = 1; i <= 18; i++) {
        const t = i / 18;
        const bend =
          t * t * (80 + game.draw * 40) - Math.max(0, t - 0.81) * 260;
        const reach = side * t * (123 - game.draw * 18);
        const end = hold.clone().add(v(-reach * 0.39, reach, bend));
        let color = i % 2 ? 0x62301e : 0x773e24;
        if (i <= 3) {
          color = 0x263f3d;
        }
        if (i === 4 || i === 15 || i === 17) {
          color = 0xf4bd60;
        }
        if (i > 15 && i !== 17) {
          color = 0x9a3522;
        }

        bow.add(prev, end, 6 - 3 * t, color);
        prev = end;
      }

      bow.add(prev, nock, 0.78, 0xffefbc);
    }

    if (!game.flight) {
      const tip = position(sight, 0);
      tip.y -= raised;
      arrow(tip, nock);
    }
    if (!game.drawing) {
      return;
    }

    for (const sign of [-1, 1]) {
      const center = v(sight.x, -sight.y, 700);
      for (const axis of [v(sign, 0, 0), v(0, sign, 0)]) {
        const a = center.clone().addScaledVector(axis, 4);
        const b = center.clone().addScaledVector(axis, 12);
        cross.add(a, b, 2, 0x223937);
        a.z += 2;
        b.z += 2;
        cross.add(a, b, 0.95, 0xfff4d2);
      }
    }
  }

  function fired(shot: Shot, t: number) {
    const tip = position(shot, t);
    if (t === 1 && Math.hypot(shot.x, shot.y) > targetRadius + 5) {
      return;
    }
    if (tip.y < -272) {
      tip.y = -272;
    }

    const direction = position(shot, t - 0.01)
      .sub(tip)
      .normalize();
    const tail = tip.clone().addScaledVector(direction, 147);
    const nock = v(-7, -32, 872 + shot.draw * 60);
    tail.lerp(nock, Math.max(0, 1 - t * 9));
    arrow(tip, tail);
  }

  return {
    down(p) {
      game.down(p);
    },
    move: game.move,
    up(p) {
      game.up(p);
    },
    cancel: game.cancel,
    tick(dt) {
      game.tick(dt);
    },
    heading: () => labels.archery[lang],
    progress: () => formats[lang].progress(game.shots.length, arrows),
    hint: () => labels.aim[lang],
    result: () =>
      game.shots.length === arrows
        ? formats[lang].progress(game.score, 10 * arrows)
        : undefined,
    backdrop: hills,
    render(renderer, background, scale) {
      const { width, height } = renderer.domElement;
      camera.aspect = width / height;
      camera.fov = T.MathUtils.radToDeg(
        2 * Math.atan(height / (2 * scale * focal)),
      );
      camera.updateProjectionMatrix();
      scene.background = background;
      const flutter = game.wind();
      const endX = pole.x + flutter * 4;
      const endY = pole.y - 48 + Math.abs(flutter);
      cloth.setXYZ(0, pole.x, pole.y - 12, pole.z);
      cloth.setXYZ(1, endX, endY, pole.z + 18);
      cloth.setXYZ(2, pole.x, pole.y - 54, pole.z);
      cloth.setXYZ(3, endX, endY - 34, pole.z + 18);
      cloth.needsUpdate = true;
      shafts.clear();
      drawBow();
      for (const shot of game.shots) {
        fired(shot, 1);
      }

      if (game.flight) {
        fired(game.arrow, 1 - game.flight);
      }

      renderer.render(scene, camera);
    },

    dispose() {
      kit.dispose();
    },
  };
}
