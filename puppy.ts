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
  const brown = 0xcf8145;
  const black = 0x30232b;
  const shadow = oval(0x8b7758, 0, 0.016, 0, 0.36, 0.015, 0.5);
  oval(cream, 0, 0.39, 0, 0.28, 0.267, 0.43);
  oval(0xc73d3c, 0, 0.52, 0.24, 0.263, 0.104, 0.225);
  oval(cream, 0, 0.743, 0.278, 0.368, 0.339, 0.319);
  const paws: { foot: T.Object3D; phase: number }[] = [];
  for (const s of [-1, 1]) {
    oval(brown, s * 0.226, 0.97, 0.22, 0.127, 0.21, 0.109).rotation.z =
      -s * 0.33;
    oval(black, s * 0.141, 0.848, 0.56, 0.045, 0.063, 0.044);
    for (const end of [-1, 1]) {
      const foot = oval(white, s * 0.164, 0.15, end * 0.21, 0.11, 0.15, 0.117);
      paws.push({ foot, phase: s * end });
    }
  }
  oval(white, 0, 0.69, 0.567, 0.18, 0.124, 0.108);
  oval(black, 0, 0.753, 0.665, 0.064, 0.046, 0.038);
  oval(0xf66e70, 0, 0.605, 0.647, 0.044, 0.063, 0.031);
  const tail = oval(white, 0, 0.597, -0.381, 0.104, 0.209, 0.126);
  const mesh = new T.InstancedMesh(
    new T.SphereGeometry(1, 8, 5),
    new T.MeshLambertMaterial(),
    parts.length,
  );
  parts.forEach(({ color }, i) => {
    mesh.setColorAt(i, new T.Color(color));
  });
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
