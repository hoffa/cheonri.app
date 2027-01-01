import { elevation } from "./crossings.ts";
import * as T from "three";
import type { companionTrail } from "./companion";

import type { Appearance } from "./appearance.ts";
export function petModel(id: Appearance["pet"]) {
  const cat = id === "tabby";
  const dark = id === "black";
  const parts: { pose: T.Object3D; color: number }[] = [];

  function oval(
    color: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) {
    const pose = new T.Object3D();
    pose.position.set(x, y, z);
    pose.scale.set(w, h, d);
    parts.push({ pose, color });

    return pose;
  }

  const cream = dark ? 0x353341 : 0xffe6b6;
  const white = dark ? 0x686271 : 0xfff8dc;
  const honey = dark ? 0x191827 : 0xd9985e;
  const black = 0x30232b;
  const shadow = oval(0x8b7758, 0, 0.016, 0, 0.36, 0.015, 0.5);
  const paws: { foot: T.Object3D; phase: number }[] = [];

  function sapsali() {
    oval(cream, 0, 0.39, 0, 0.28, 0.267, 0.43);
    oval(0xc73d3c, 0, 0.52, 0.24, 0.263, 0.104, 0.225);
    oval(cream, 0, 0.743, 0.278, 0.368, 0.339, 0.319);
    for (const s of [-1, 1]) {
      // A shaggy Sapsali coat, parted just above the eyes.
      oval(honey, s * 0.343, 0.767, 0.215, 0.164, 0.275, 0.193).rotation.z =
        s * 0.31;
      oval(cream, s * 0.242, 0.698, 0.426, 0.158, 0.199, 0.13).rotation.z =
        s * 0.48;
      oval(white, s * 0.143, 1.013, 0.43, 0.204, 0.103, 0.16).rotation.z =
        -s * 0.36;
      oval(
        dark ? 0x0f0c15 : black,
        s * 0.148,
        0.853,
        0.569,
        0.054,
        0.071,
        0.048,
      );
      oval(white, s * 0.081, 0.681, 0.587, 0.12, 0.124, 0.113).rotation.z =
        s * 0.24;
      oval(cream, s * 0.198, 0.38, -0.09, 0.131, 0.237, 0.274).rotation.x =
        -0.5;
      if (dark) {
        oval(0xffefd3, s * 0.136, 0.877, 0.615, 0.019, 0.023, 0.014);
      }
    }

    oval(cream, 0, 1.067, 0.277, 0.11, 0.096, 0.184).rotation.x = -0.26;
    oval(black, 0, 0.766, 0.687, 0.075, 0.046, 0.038);
    oval(0xf66e70, 0, 0.595, 0.686, 0.044, 0.063, 0.031);

    return oval(white, 0, 0.608, -0.412, 0.148, 0.247, 0.158);
  }

  function tabby() {
    const ginger = 0xec913f;
    const stripe = 0xa74b22;
    oval(ginger, 0, 0.41, 0, 0.241, 0.245, 0.425);
    oval(white, 0, 0.44, 0.258, 0.176, 0.228, 0.14);
    oval(ginger, 0, 0.75, 0.3, 0.38, 0.313, 0.293);
    for (const s of [-1, 1]) {
      for (let i = 0; i < 6; i++) {
        const r = 0.146 - i * 0.021;
        oval(
          ginger,
          s * (0.215 + i * 0.013),
          0.926 + i * 0.041,
          0.3,
          r,
          0.1,
          r,
        );
      }

      oval(0xf49085, s * 0.25, 1.015, 0.388, 0.064, 0.097, 0.025).rotation.z =
        -s * 0.22;
      oval(white, s * 0.087, 0.687, 0.55, 0.135, 0.106, 0.073);
      oval(black, s * 0.158, 0.813, 0.562, 0.049, 0.076, 0.04);
      oval(white, s * 0.149, 0.837, 0.6, 0.015, 0.019, 0.01);
      for (const h of [0.69, 0.76]) {
        oval(stripe, s * 0.285, h, 0.472, 0.075, 0.016, 0.022).rotation.y =
          s * 0.71;
      }
    }

    for (const i of [-1, 0, 1]) {
      oval(stripe, i * 0.083, 0.974, 0.46, 0.022, 0.105, 0.026).rotation.x =
        -0.91;
      oval(stripe, 0, 0.576, -0.09 + i * 0.13, 0.189, 0.068, 0.035);
    }

    oval(0xb15046, 0, 0.744, 0.62, 0.04, 0.03, 0.024);

    return oval(ginger, 0, 0.685, -0.44, 0.079, 0.35, 0.078);
  }

  const tail = cat ? tabby() : sapsali();
  for (const s of [-1, 1]) {
    for (const end of [-1, 1]) {
      const foot = oval(white, s * 0.164, 0.15, end * 0.21, 0.11, 0.15, 0.117);
      paws.push({ foot, phase: s * end });
    }
  }

  const mesh = new T.InstancedMesh(
    new T.SphereGeometry(1, 8, 5),
    new T.MeshLambertMaterial(),
    parts.length,
  );
  parts.forEach(({ color }, i) => {
    mesh.setColorAt(i, new T.Color(color));
  });
  mesh.scale.setScalar(cat ? 0.74 : 0.8);
  mesh.boundingSphere = new T.Sphere(new T.Vector3(0, 0.55, 0), 1);
  let previous = -1;

  function place(
    follower: ReturnType<typeof companionTrail>["follower"],
    time: number,
    eating = false,
  ) {
    mesh.position.set(follower.x, elevation(follower), follower.z);
    mesh.rotation.order = "YXZ";
    mesh.rotation.y = follower.facing;
    mesh.rotation.x = eating ? 0.52 + 0.085 * Math.sin(time * 8) : 0;
    const gait =
      previous === follower.distance
        ? 0
        : Math.sin(follower.distance * (cat ? 10 : 8));
    previous = follower.distance;
    for (const { foot, phase } of paws) {
      foot.position.y = 0.15 + Math.max(0, phase * gait) * 0.07;
      if (cat) {
        foot.position.z =
          Math.sign(foot.position.z) * 0.21 + phase * gait * 0.08;
      }

      foot.rotation.x = phase * gait * 0.54;
    }

    tail.position.x = cat
      ? 0.19 + Math.sin(time * 2.4) * 0.08
      : Math.sin(time * 8) * 0.13;
    tail.rotation.z = -tail.position.x * (cat ? 1.85 : 3);
    parts.forEach(({ pose }, i) => {
      pose.updateMatrix();
      if (pose !== shadow) {
        pose.matrix.elements[13] += Math.abs(gait) * 0.046;
      }

      mesh.setMatrixAt(i, pose.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }

  function previewPose(angle: number) {
    previous = 0;
    place({ x: 0, z: 0, distance: 0, facing: angle }, 0.23);
  }

  function dispose() {
    mesh.removeFromParent();
    mesh.dispose();
    mesh.geometry.dispose();
    mesh.material.dispose();
  }

  return { id, mesh, place, pose: previewPose, dispose };
}
