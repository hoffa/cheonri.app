import type { MeshLambertMaterial } from "three";

// Each obstruction owns its fade. The opaque material stays shared.
export function occlusionFade(solid: MeshLambertMaterial) {
  let progress = 0;
  let translucent: MeshLambertMaterial | undefined;
  return (blocked: boolean, dt: number) => {
    const duration = blocked ? 0.2 : 0.32;
    progress = Math.max(
      0,
      Math.min(1, progress + (blocked ? dt : -dt) / duration),
    );
    if (progress === 0) {
      return solid;
    }
    if (!translucent) {
      translucent = solid.clone();
      translucent.transparent = true;
      translucent.depthWrite = false;
    }
    const eased = progress * progress * (3 - 2 * progress);
    translucent.opacity = 1 - 0.895 * eased;
    return translucent;
  };
}
