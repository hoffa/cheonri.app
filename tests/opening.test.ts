import test from "node:test";
import assert from "node:assert/strict";
import { firstBowl } from "../simulation/opening.ts";
import { opening } from "../content/opening.ts";

void test("each childhood beat resumes by name and Father's help preserves the finished profile", () => {
  let story = firstBowl();
  let profile: typeof story.bowl;
  assert.equal(new Set(opening.map((step) => step.id)).size, opening.length);
  for (const beat of opening) {
    story = firstBowl(story.serialize());
    assert.equal(story.current?.id, beat.id);
    if (beat.kind === "wheel") {
      story.advance();
      assert.ok(story.session);
      story.session.down({ x: 60, y: -44 });
      story.session.up({ x: 96, y: -78 });
      profile = story.session.profile;
      story = firstBowl(story.serialize());
      assert.deepEqual(story.session?.profile, profile);
      story.fire();
    }

    story.advance();
  }

  const adult = firstBowl(story.serialize());
  assert.equal(adult.current, undefined);
  assert.deepEqual(adult.bowl, profile);
});

void test("skipping gives no bowl, invalid saves cannot trap the player at the wheel", () => {
  const story = firstBowl();
  story.skip();
  assert.equal(firstBowl(story.serialize()).current, undefined);
  assert.equal(story.bowl, undefined);
  for (const raw of [
    "{",
    '{"id":"clay","profile":[90]}',
    '{"id":"clay","profile":[1,2,3]}',
    '{"id":"gift","profile":[]}',
    '{"id":"bad","profile":[]}',
  ]) {
    assert.equal(firstBowl(raw).current?.id, "spring");
  }
});
