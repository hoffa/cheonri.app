import { controls } from "./input";
import { walkingScene } from "./scene";
import { createWalker, walk } from "./walk";
import { obstacles } from "./layout";
import { frameClock, fixedRate } from "./clock";

const canvas = document.querySelector("canvas");
const hint = document.querySelector("p");
if (!canvas || !hint) {
  throw new Error("Missing walking canvas or control hint");
}
const player = createWalker();
const readInput = controls(canvas);
const scene = walkingScene(canvas);
const ambient = fixedRate(10, scene.updateAmbient);

let clock = frameClock();
let time = 0;
let lastYaw = 0;
let request = 0;
function frame(now: number) {
  request = requestAnimationFrame(frame);
  const { direction, yaw } = readInput();
  const active = direction.x !== 0 || direction.z !== 0 || yaw !== lastYaw;
  const dt = clock(now, active ? 60 : 20);
  if (dt === undefined) {
    return;
  }
  lastYaw = yaw;
  const moving = walk(player, direction, dt, yaw, obstacles);
  if (moving && hint && !hint.hidden) {
    hint.hidden = true;
  }
  ambient(dt);
  time += dt;
  scene.draw(player, moving, yaw, time);
}
function resume() {
  cancelAnimationFrame(request);
  clock = frameClock();
  if (!document.hidden) {
    request = requestAnimationFrame(frame);
  }
}
document.addEventListener("visibilitychange", resume);
resume();
