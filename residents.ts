import * as T from "three";
import type { Life } from "./simulation/life";
import { walker } from "./character";
import type { createWalker } from "./walk";

export function animateWalker(
  model: ReturnType<typeof walker>,
  pose: ReturnType<typeof createWalker>,
  moving: boolean,
  time: number,
) {
  const { body, feet } = model;
  body.rotation.y = pose.facing;
  const step = moving ? Math.sin(pose.distance * 4.5) : 0;
  feet.forEach((foot, i) => {
    foot.position.z = 0.065 + (i === 0 ? 0.22 : -0.22) * step;
  });
  body.position.y = Math.abs(step) * 0.06;
  body.scale.y = moving ? 1 : 1 + Math.sin(time * 2.2) * 0.013;
}

export function residents(group: T.Group, life: Life, shadow: T.Mesh) {
  const views = life.actors.map((actor) => {
    const root = new T.Group();
    root.position.set(actor.pose.x, 0, actor.pose.z);
    group.add(root);
    let wearing = actor.look;
    let model = walker(wearing);
    root.add(shadow.clone(), model.body);
    return (time: number) => {
      if (wearing !== actor.look) {
        model.body.removeFromParent();
        model.dispose();
        wearing = actor.look;
        model = walker(wearing);
        root.add(model.body);
      }
      root.position.set(actor.pose.x, 0, actor.pose.z);
      animateWalker(model, actor.pose, actor.moving, time);
    };
  });
  return (time: number) => {
    for (const view of views) {
      view(time);
    }
  };
}
