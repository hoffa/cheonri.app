import * as T from "three";
import type { puppyTrail } from "./companion";

export function puppy() {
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
  const cream = 0xffe6b6;
  const white = 0xfff8dc;
  const honey = 0xd9985e;
  const black = 0x30232b;
  const shadow = oval(0x8b7758, 0, 0.016, 0, 0.36, 0.015, 0.5);
  oval(cream, 0, 0.39, 0, 0.28, 0.267, 0.43);
  oval(0xc73d3c, 0, 0.52, 0.24, 0.263, 0.104, 0.225);
  oval(cream, 0, 0.743, 0.278, 0.368, 0.339, 0.319);
  const paws: { foot: T.Object3D; phase: number }[] = [];
  for (const s of [-1, 1]) {
    // A shaggy Sapsali coat, parted just above the eyes.
    oval(honey, s * 0.343, 0.767, 0.215, 0.164, 0.275, 0.193).rotation.z =
      s * 0.31;
    oval(cream, s * 0.242, 0.698, 0.426, 0.158, 0.199, 0.13).rotation.z =
      s * 0.48;
    oval(white, s * 0.143, 1.013, 0.43, 0.204, 0.103, 0.16).rotation.z =
      -s * 0.36;
    oval(black, s * 0.148, 0.853, 0.569, 0.054, 0.071, 0.048);
    oval(white, s * 0.081, 0.681, 0.587, 0.12, 0.124, 0.113).rotation.z =
      s * 0.24;
    oval(cream, s * 0.198, 0.38, -0.09, 0.131, 0.237, 0.274).rotation.x = -0.5;
    for (const end of [-1, 1]) {
      const foot = oval(white, s * 0.164, 0.15, end * 0.21, 0.11, 0.15, 0.117);
      paws.push({ foot, phase: s * end });
    }
  }
  oval(cream, 0, 1.067, 0.277, 0.11, 0.096, 0.184).rotation.x = -0.26;
  oval(black, 0, 0.766, 0.687, 0.075, 0.046, 0.038);
  oval(0xf66e70, 0, 0.595, 0.686, 0.044, 0.063, 0.031);
  const tail = oval(white, 0, 0.608, -0.412, 0.148, 0.247, 0.158);
  const mesh = new T.InstancedMesh(
    new T.SphereGeometry(1, 8, 5),
    new T.MeshLambertMaterial(),
    parts.length,
  );
  parts.forEach(({ color }, i) => {
    mesh.setColorAt(i, new T.Color(color));
  });
  mesh.scale.setScalar(0.8);
  mesh.boundingSphere = new T.Sphere(new T.Vector3(0, 0.55, 0), 1);
  let previous = -1;
  function place(dog: ReturnType<typeof puppyTrail>["dog"], time: number) {
    mesh.position.set(dog.x, 0, dog.z);
    mesh.rotation.y = dog.facing;
    const gait = previous === dog.distance ? 0 : Math.sin(dog.distance * 8);
    previous = dog.distance;
    for (const { foot, phase } of paws) {
      foot.position.y = 0.15 + Math.max(0, phase * gait) * 0.07;
      foot.rotation.x = phase * gait * 0.54;
    }
    tail.position.x = Math.sin(time * 8) * 0.13;
    tail.rotation.z = -tail.position.x * 3;
    parts.forEach(({ pose }, i) => {
      pose.updateMatrix();
      if (pose !== shadow) {
        pose.matrix.elements[13] += Math.abs(gait) * 0.046;
      }
      mesh.setMatrixAt(i, pose.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }
  return { mesh, place };
}
