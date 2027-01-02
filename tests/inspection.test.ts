import assert from "node:assert/strict";
import test from "node:test";
import { homeJars } from "../layout.ts";
import { nearbyLandmark } from "../simulation/inspection.ts";

await test("the jar terrace is readable at both ends and clears when walking away", () => {
  assert.equal(nearbyLandmark({ x: 0, z: 0 }), undefined);
  for (const side of [-1, 1]) {
    const visitor = {
      x: homeJars.x + side * (homeJars.halfX + 1),
      z: homeJars.z,
    };
    assert.equal(nearbyLandmark(visitor)?.note, "jangdokdae");
    assert.equal(
      nearbyLandmark({ ...visitor, x: visitor.x + side * 2 }),
      undefined,
    );
  }
});
