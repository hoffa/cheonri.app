import { catalogKeys } from "./keys.ts";
// Delay after each visible grapheme, in milliseconds. No frame loop is
// needed during punctuation pauses or after the line has finished.
export const delays = { slow: 64, normal: 36, fast: 17, instant: 0 };
export type Pace = keyof typeof delays;
const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });

export function dialoguePace(saved: string | null, reduced: boolean): Pace {
  return (
    catalogKeys(delays).find((key) => key === saved) ??
    (reduced ? "instant" : "normal")
  );
}

export function* lineSteps(line: string) {
  for (const { index, segment } of segmenter.segment(line)) {
    const end = index + segment.length;
    let beats = 1;
    if (/[.!?…。？！]/u.test(segment)) {
      beats = 5;
    } else if (/[,，、]/u.test(segment)) {
      beats = 3;
    }

    yield { end, beats };
  }
}

export function typewriter(
  render: (visible: string, remaining: string) => void,
) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let pace: Pace = "normal";
  let line = "";
  let steps = lineSteps(line);

  function cancel() {
    clearTimeout(timer);
    timer = undefined;
  }

  function finish() {
    cancel();
    render(line, "");
  }

  function advance() {
    const step = steps.next();
    if (
      pace === "instant" ||
      step.done === true ||
      step.value.end === line.length
    ) {
      finish();

      return;
    }

    const { end, beats } = step.value;
    render(line.slice(0, end), line.slice(end));
    timer = setTimeout(advance, delays[pace] * beats);
  }

  return {
    get playing() {
      return timer !== undefined;
    },

    play(text: string, speed: Pace) {
      cancel();
      line = text;
      steps = lineSteps(text);
      pace = speed;
      advance();
    },

    setPace(speed: Pace) {
      pace = speed;
      if (timer !== undefined) {
        cancel();
        advance();
      }
    },
    finish,
    cancel,
  };
}
