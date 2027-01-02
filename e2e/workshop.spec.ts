import { expect, test } from "@playwright/test";
import { stroke, sculpt } from "./workshop";
import { stitch, stitches } from "../simulation/sewing";
test("practice on the world canvas, return to each station and replay", async ({
  page,
  hasTouch,
}) => {
  test.setTimeout(60000);
  await page.goto("/?playground");
  const canvas = page.locator("canvas");
  for (const kind of ["pottery", "archery", "sewing"]) {
    await page.locator("summary").click();
    await page.getByRole("button", { name: "Practice " + kind }).click();
    await expect(page.locator("#village-time")).toBeHidden();
    await expect(canvas).toHaveCount(1);
    await expect(page.locator("#workshop-title")).toBeVisible();
    await expect(page.locator("#workshop-hint")).toBeVisible();
    if (kind === "pottery") {
      await sculpt(page, hasTouch);
      await page.locator("#workshop-reset").click();
      await expect(page.locator("#workshop-finish")).toBeDisabled();
      await sculpt(page, hasTouch);
      await page.locator("#workshop-finish").click();
    } else if (kind === "archery") {
      for (let i = 0; i < 3; i++) {
        await stroke(page, hasTouch, [
          { x: 0, y: 70 },
          { x: 12, y: 80 },
        ]);
        await expect(canvas).toHaveAccessibleName(
          new RegExp(String(i + 1) + " / 3"),
        );
      }
    } else {
      await stroke(
        page,
        hasTouch,
        Array.from({ length: stitches + 1 }, (_, i) => stitch(i)),
      );
    }

    await expect(page.locator("#workshop-hint")).toContainText(
      "Tap to try again",
    );
    await stroke(page, hasTouch, [{ x: 0, y: 0 }]);
    await expect(canvas).not.toHaveAccessibleName(/Tap to try again/);
    if (hasTouch) {
      await page.getByRole("button", { name: "Back", exact: true }).tap();
    } else {
      await page.keyboard.press("Escape");
    }

    await expect(page.locator("#workshop")).toBeHidden();
    await expect(page.locator("#talk")).toBeVisible();
    await page.locator("#talk").click();
    await expect(page.locator("body")).toHaveAttribute("data-activity", "");
    await page.keyboard.press("Escape");
    await expect(page.locator("#journey")).toBeHidden();
  }
});
