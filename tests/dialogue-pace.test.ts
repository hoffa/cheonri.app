import assert from "node:assert/strict";
import { test } from "node:test";
import { dialoguePace, lineSteps, typewriter } from "../dialogue-pace.ts";

await test("explicit preferences override motion defaults and invalid settings fall back", () => {
  assert.equal(dialoguePace(null, false), "normal");
  assert.equal(dialoguePace("invalid", true), "instant");
  assert.equal(dialoguePace("slow", true), "slow");
});
await test("reveal whole Hangul syllables, accents and emoji", () => {
  const text = "한e\u0301👩‍🌾!";
  assert.deepEqual(
    Array.from(lineSteps(text), ({ end }) => text.slice(0, end)),
    ["한", "한e\u0301", "한e\u0301👩‍🌾", text],
  );
});
await test("punctuation pauses, replacement, cancellation and immediate completion", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const frames: string[] = [];
  const writer = typewriter((visible) => frames.push(visible));
  writer.play("a,b", "normal");
  t.mock.timers.tick(36);
  t.mock.timers.tick(107);
  assert.deepEqual(frames, ["a", "a,"]);
  t.mock.timers.tick(1);
  assert.equal(frames.at(-1), "a,b");
  writer.play("abc", "slow");
  writer.play("XY", "fast");
  writer.cancel();
  t.mock.timers.tick(500);
  assert.deepEqual(frames, ["a", "a,", "a,b", "a", "X"]);
  writer.play("hello", "slow");
  writer.setPace("instant");
  assert.equal(frames.at(-1), "hello");
  assert.equal(writer.playing, false);
});
