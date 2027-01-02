import * as T from "three";
import { clayMesh } from "../clay-mesh";
import { baseY, tilt, rings, type Profile } from "../simulation/pottery";
import { hills, wood, stroke, type Brush } from "./paint";

export function studio(c: Brush) {
  hills(c);
  // Window frame and a low timber bench.
  for (const side of [-1, 1]) {
    for (const x of [134, 244, 354]) {
      stroke(c, "#552f26", 17, x * side, -600, x * side, 50);
      stroke(c, "#995336", 9, (x - 3) * side, -600, (x - 3) * side, 50);
    }
  }

  stroke(c, "#572e24", 15, -800, 8, 800, 8);
  stroke(c, "#c2804c", 4, -800, 3, 800, 3);
  wood(c, 16);
}

export function wheelView() {
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-150, 150, 150, -150, 1, 1200);
  const center = baseY / Math.cos(tilt);
  camera.position.set(0, center + 600 * Math.sin(tilt), 600 * Math.cos(tilt));
  camera.lookAt(0, center, 0);
  const key = new T.DirectionalLight(0xffebce, 2.25);
  key.position.set(-3, 4, 2);
  const edge = new T.DirectionalLight(0xffdda8, 1.55);
  edge.position.set(3, 2, -3);
  scene.add(key, edge, new T.HemisphereLight(0xfff2dc, 0xf3b3a1, 1.28));
  const spindle = new T.Group();
  scene.add(spindle);
  const clay = clayMesh(48, rings);
  const vessel = new T.Mesh(
    clay.geometry,
    new T.MeshPhongMaterial({
      color: 0xc57451,
      vertexColors: true,
      specular: 0x573122,
      shininess: 28,
    }),
  );
  spindle.add(vessel);
  const materials = new Set<T.Material>([vessel.material]);
  const disk = new T.CylinderGeometry(1, 1, 1, 48);

  function layer(radius: number, y: number, h: number, tint: number) {
    const part = new T.Mesh(disk, new T.MeshLambertMaterial({ color: tint }));
    materials.add(part.material);
    part.scale.set(radius, h, radius);
    part.position.y = y;
    spindle.add(part);

    return part;
  }

  layer(92, -74, 98, 0x77442d);
  layer(97, -36, 5, 0x4c2c24);
  layer(97, -112, 7, 0x492a1f);
  layer(109, -124, 16, 0x603625);
  layer(114, -134, 7, 0x442420);
  layer(123, -18, 18, 0x653727);
  layer(125, -10, 9, 0xb97841);
  layer(123, -4, 6, 0xe8ab6a);
  layer(118, -1, 1, 0xa8693a);
  layer(115, -0.6, 0.5, 0xcb8b51);
  const shadow = layer(75, -0.18, 0.2, 0x78422f);
  const peg = new T.BoxGeometry(3, 1, 8);
  const brass = new T.MeshLambertMaterial({ color: 0xfad394 });
  const inlays = new T.InstancedMesh(peg, brass, 12);
  for (let i = 0; i < inlays.count; i++) {
    const a = (i * 2 * Math.PI) / inlays.count;
    inlays.setMatrixAt(
      i,
      new T.Matrix4()
        .makeRotationY(a)
        .setPosition(111 * Math.sin(a), 0, 111 * Math.cos(a)),
    );
  }

  spindle.add(inlays);
  materials.add(brass);
  let previous: Profile | undefined;

  return {
    render(
      renderer: T.WebGLRenderer,
      background: T.Texture,
      scale: number,
      profile: Profile,
      angle: number,
    ) {
      const { width, height } = renderer.domElement;
      camera.left = -width / (2 * scale);
      camera.right = -camera.left;
      camera.top = height / (2 * scale);
      camera.bottom = -camera.top;
      camera.updateProjectionMatrix();
      if (previous !== profile) {
        clay.update(profile);
        const foot = profile.radii[0] ?? 60;
        shadow.scale.set(foot + 10, 0.2, foot + 5);
        previous = profile;
      }

      spindle.rotation.y = angle;
      scene.background = background;
      renderer.render(scene, camera);
    },

    dispose() {
      inlays.dispose();
      peg.dispose();
      disk.dispose();
      clay.geometry.dispose();
      for (const material of materials) {
        material.dispose();
      }
    },
  };
}
