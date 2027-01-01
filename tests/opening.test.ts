import test from "node:test";
import assert from "node:assert/strict";
import { firstBowl } from "../simulation/opening.ts";
import { opening } from "../content/opening.ts";

void test("each childhood beat resumes by name and Father's help preserves the finished profile", () => {
  let story = firstBowl();
  assert.equal(new Set(opening.map((step) => step.id)).size, opening.length);
  for (const beat of opening) {
    story = firstBowl(story.serialize());
    assert.equal(story.current?.id, beat.id);
    if (beat.kind === "wheel") {
      story.advance();
      assert.equal(story.session?.stage, 0);
      story.press(-100);
      story = firstBowl(story.serialize());
      assert.equal(story.session?.stage, 1);
      story.press(0);
      story.press(100);
    }

    story.advance();
  }

  const adult = firstBowl(story.serialize());
  assert.equal(adult.current, undefined);
  assert.deepEqual(adult.bowl, [-65, 0, 65]);
});

void test("skipping gives no bowl, invalid saves cannot trap the player at the wheel", () => {
  const story = firstBowl();
  story.skip();
  assert.equal(firstBowl(story.serialize()).current, undefined);
  assert.equal(story.bowl, undefined);
  for (const raw of [
    "{",
    '{"id":"clay","marks":[90]}',
    '{"id":"clay","marks":[1,2,3]}',
    '{"id":"gift","marks":[]}',
    '{"id":"bad","marks":[]}',
  ]) {
    assert.equal(firstBowl(raw).current?.id, "spring");
  }
});
