import * as T from "three";

export function walker() {
  const body = new T.Group();
  const head = new T.Group();
  body.add(head);
  head.position.y = 1.68;
  // Let the face catch the elevated camera while keeping the bun behind it.
  head.rotation.x = -0.32;
  const details: { pose: T.Object3D; color: number }[] = [];
  const large: typeof details = [];
  const smallSphere = new T.SphereGeometry(1, 8, 6);
  const hair = 0x241d2b;
  const skin = 0xffc395;
  const jade = 0x43a991;
  const skirt = 0xc53150;
  function oval(
    parent: T.Group,
    color: number,
    x: number,
    y: number,
    z: number,
    rx: number,
    ry: number,
    rz: number,
    detailed = Math.max(rx, ry, rz) >= 0.22,
  ) {
    const mesh = new T.Object3D();
    const batch = detailed ? large : details;
    batch.push({ pose: mesh, color });
    mesh.position.set(x, y, z);
    mesh.scale.set(rx, ry, rz);
    parent.add(mesh);
    return mesh;
  }
  oval(head, hair, 0, 0.068, -0.09, 0.536, 0.495, 0.46);
  oval(head, skin, 0, -0.025, 0.075, 0.492, 0.423, 0.412);
  oval(head, hair, 0, 0.34, -0.44, 0.255, 0.23, 0.235);
  oval(head, 0xe64254, 0, 0.239, -0.32, 0.248, 0.105, 0.21);
  for (const s of [-1, 1]) {
    oval(head, hair, s * 0.232, 0.278, 0.258, 0.313, 0.161, 0.18).rotation.z =
      -s * 0.38;
    oval(head, hair, s * 0.443, 0.049, 0.11, 0.075, 0.207, 0.16);
    oval(head, skin, s * 0.466, -0.104, 0.093, 0.083, 0.092, 0.09);
    // Keep the eye silhouettes at full detail even at pixel scale.
    oval(head, hair, s * 0.184, -0.042, 0.451, 0.056, 0.086, 0.043, true);
    oval(
      head,
      0xfe7f7c,
      s * 0.299,
      -0.137,
      0.385,
      0.077,
      0.039,
      0.032,
    ).rotation.y = s * 0.68;
  }
  oval(head, 0x8d4743, 0, -0.174, 0.461, 0.054, 0.023, 0.014);
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5;
    oval(
      head,
      0xff6284,
      0.416 + 0.091 * Math.sin(a),
      0.219 + 0.091 * Math.cos(a),
      0.31,
      0.069,
      0.07,
      0.058,
    );
  }
  oval(head, 0xffcd54, 0.416, 0.219, 0.36, 0.053, 0.055, 0.042);
  const dress = new T.Mesh(
    new T.CylinderGeometry(0.29, 0.56, 0.8, 16),
    new T.MeshLambertMaterial({ color: skirt }),
  );
  dress.position.y = 0.594;
  body.add(dress);
  oval(body, jade, 0, 1.119, 0, 0.38, 0.284, 0.305);
  const shoe = new T.MeshLambertMaterial({ color: 0x39272a });
  const feet = [-1, 1].map((s) => {
    oval(body, jade, s * 0.414, 1.036, 0, 0.163, 0.29, 0.199).rotation.z =
      s * 0.36;
    oval(body, skin, s * 0.49, 0.826, 0.075, 0.094, 0.104, 0.108);
    oval(
      body,
      0xfff5de,
      s * 0.084,
      1.16,
      0.292,
      0.036,
      0.154,
      0.032,
    ).rotation.z = s * 0.72;
    oval(
      body,
      skirt,
      0.065 + s * 0.07,
      1.04,
      0.32,
      0.093,
      0.047,
      0.047,
    ).rotation.z = s * 0.24;
    const foot = new T.Mesh(smallSphere, shoe);
    foot.scale.set(0.132, 0.105, 0.19);
    foot.position.set(s * 0.16, 0.103, 0.065);
    body.add(foot);
    return foot;
  });
  // Bake the head tilt and local poses once. Only the feet move independently.
  body.updateMatrixWorld(true);
  const material = new T.MeshLambertMaterial();
  function batch(parts: typeof details, geometry: T.SphereGeometry) {
    const instances = new T.InstancedMesh(geometry, material, parts.length);
    parts.forEach(({ pose, color }, i) => {
      instances.setMatrixAt(i, pose.matrixWorld);
      instances.setColorAt(i, new T.Color(color));
      pose.removeFromParent();
    });
    body.add(instances);
  }
  batch(large, new T.SphereGeometry(1, 16, 12));
  batch(details, smallSphere);
  body.remove(head);
  return { body, feet };
}
