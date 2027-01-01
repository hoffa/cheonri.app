// Only installed by the comparison browser. No instrumentation ships to players.
type Frame = { time: number; draws: number; triangles: number };

declare global {
  interface Window {
    review: { frozenAt: number | null; frames: Frame[] };
  }
}

export function installProbe() {
  const probe: Window["review"] = { frozenAt: 0, frames: [] };
  window.review = probe;
  const gl = WebGL2RenderingContext.prototype;
  let draws = 0;
  let triangles = 0;

  for (const name of [
    "drawArrays",
    "drawElements",
    "drawArraysInstanced",
    "drawElementsInstanced",
  ] as const) {
    // eslint-disable-next-line @typescript-eslint/unbound-method -- Reflect.apply forwards the calling WebGL context.
    const original = gl[name];
    const indexed = name.startsWith("drawElements");
    gl[name] = function (this: WebGL2RenderingContext, ...args: number[]) {
      draws++;
      if (args[0] === gl.TRIANGLES) {
        const count = args[indexed ? 1 : 2] ?? 0;
        const instances = args[indexed ? 4 : 3] ?? 1;
        triangles += (count * instances) / 3;
      }

      Reflect.apply(original, this, args);
    };
  }

  // Freeze animation time for the screenshot. Then record only callbacks
  // that actually issue draws, so skipped refreshes don't inflate the rate.
  const schedule = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (callback) =>
    schedule((time) => {
      draws = 0;
      triangles = 0;
      callback(probe.frozenAt ?? time);
      if (draws > 0) {
        probe.frames.push({ time, draws, triangles });
      }
    });
}
