import { formats } from "./locales/format";
import type { Language } from "./locales";
import { stages, deviation, collapseLimit } from "./simulation/pottery";
import { words } from "./locales/story/kiln";
import type { wheel } from "./simulation/pottery";
type Host = {
  readonly session:
    Pick<ReturnType<typeof wheel>, "marks" | "stage"> | undefined;
  press(offset: number): void;
};

export function wheelUI(host: Host, root: HTMLElement, finish: () => void) {
  const clay = root.querySelector("path");
  const cursor = root.querySelector("circle");
  const band = root.querySelector("rect[data-safe]");
  const button = root.querySelector("button");
  if (!clay || !cursor || !band || !button) {
    throw new Error("Missing wheel controls");
  }

  band.setAttribute("x", String(140 - collapseLimit));
  band.setAttribute("width", String(2 * collapseLimit));
  let frame = 0;
  const stop = () => {
    cancelAnimationFrame(frame);
    root.hidden = true;
    button.onclick = null;
  };

  const start = (lang: Language) => {
    const session = host.session;
    if (!session) {
      return;
    }

    root.hidden = false;
    let began = performance.now();
    let offset = -100;
    const draw = (now: number) => {
      const stage = session.stage;
      offset = deviation(stage, (now - began) / 1000);
      const width = (i: number, base: number) =>
        base + 0.22 * (session.marks[i] ?? (stage === i ? offset : 0));
      const a = width(0, 37);
      const b = width(1, 69);
      const c = width(2, 86);
      clay.setAttribute(
        "d",
        `M ${String(140 - a)} 105 v-12 Q ${String(140 - b)} 83 ${String(140 - c)} 25 Q 140 10 ${String(140 + c)} 25 Q ${String(140 + b)} 83 ${String(140 + a)} 93 v12 Z`,
      );
      cursor.setAttribute("cx", String(140 + offset));
      frame = requestAnimationFrame(draw);
    };

    const label = () => {
      const index = session.stage;
      const stage = stages[index];
      if (stage) {
        button.textContent =
          formats[lang].progress(index + 1, stages.length) +
          " · " +
          words[stage][lang];
      }
    };

    button.onclick = () => {
      host.press(offset);
      if (!host.session) {
        stop();
        finish();

        return;
      }

      began = performance.now();
      cancelAnimationFrame(frame);
      draw(began);
      label();
    };

    label();
    draw(began);
    button.focus();
  };

  return { start, stop };
}
