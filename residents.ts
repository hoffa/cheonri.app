import { elevation } from "./crossings.ts";
import { turn } from "./motion";
import { activities, type Activity } from "./content/catalog";
import { wheelTop } from "./furnishings";
import { kiln } from "./layout";
import * as T from "three";
import type { Life } from "./simulation/life";
import { walker } from "./character";
import type { createWalker } from "./walk";

export function animateWalker(
  model: ReturnType<typeof walker>,
  pose: ReturnType<typeof createWalker>,
  moving: boolean,
  time: number,
  activity?: (typeof activities)[Activity]["motion"] | "supper",
) {
  const { body, feet } = model;
  body.rotation.order = "YXZ";
  body.rotation.y = pose.facing;
  body.rotation.x = 0;
  if (activity === "pottery") {
    body.rotation.x = 0.23 + 0.09 * Math.sin(time * 2.6);
  }
  if (activity === "jars") {
    body.rotation.x = 0.16 + 0.16 * Math.sin(time * 2);
    body.rotation.y += 0.25 * Math.cos(time * 2);
  }
  if (activity === "market") {
    body.rotation.y += 0.6 * Math.sin(time * 0.85);
  }
  if (activity === "supper") {
    body.rotation.x = 0.09 + 0.07 * Math.sin(time * 2 + pose.x);
  }

  const step = moving ? Math.sin(pose.distance * 4.5) : 0;
  feet.forEach((foot, i) => {
    foot.position.z = 0.065 + (i === 0 ? 0.22 : -0.22) * step;
  });
  body.position.y = Math.abs(step) * 0.06;
  body.scale.y = moving ? 1 : 1 + Math.sin(time * 2.2) * 0.013;
  if (activity === "supper") {
    body.scale.y *= 0.78;
  }
}

export function residents(group: T.Group, life: Life, shadow: T.Mesh) {
  const wheel = new T.Mesh(
    wheelTop(),
    new T.MeshLambertMaterial({ vertexColors: true }),
  );
  wheel.position.set(kiln.x + 1.2, 0.64, kiln.z + 0.52);
  group.add(wheel);
  const views = life.actors.map((actor) => {
    const root = new T.Group();
    root.position.set(actor.pose.x, elevation(actor.pose), actor.pose.z);
    group.add(root);
    let wearing = actor.look;
    let model = walker(wearing);
    root.add(shadow.clone(), model.body);
    let heading = actor.pose.facing;

    return (time: number, dt: number) => {
      if (wearing !== actor.look) {
        model.body.removeFromParent();
        model.dispose();
        wearing = actor.look;
        model = walker(wearing);
        root.add(model.body);
      }

      root.position.set(actor.pose.x, elevation(actor.pose), actor.pose.z);
      const job = life.working(actor);
      const task = job && activities[job].motion;
      if (task === "pottery") {
        wheel.rotation.y = time * 3.6;
        wheel.scale.y = 1 + 0.17 * Math.sin(time * 2.6);
      }

      const seated =
        life.dining &&
        (actor.person.id === "mother" || actor.person.id === "father");
      animateWalker(
        model,
        actor.pose,
        actor.moving,
        time,
        seated ? "supper" : task,
      );
      const body = model.body;
      heading = life.dining
        ? body.rotation.y
        : turn(heading, body.rotation.y, dt);
      body.rotation.y = heading;
    };
  });

  return (time: number, dt: number) => {
    for (const view of views) {
      view(time, dt);
    }
  };
}
