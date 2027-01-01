import { enterVillage } from "./village";
import { expect, test } from "@playwright/test";

test("a reveal gesture never takes a reply", async ({ page, hasTouch }) => {
  await page.clock.install();
  await page.goto("/");
  await enterVillage(page);
  const talk = page.locator("#talk");
  await expect(talk).toBeVisible();
  await page.clock.pauseAt(
    new Date((await page.evaluate(() => Date.now())) + 1000),
  );
  await talk.click();
  const spoken = page.locator("#spoken");
  const choices = page.locator("#responses");
  await expect(spoken).toHaveText("Y");
  await expect(page.locator("#line")).toHaveAccessibleName(/crisp rice/);
  await expect(choices).toHaveAttribute("inert", "");
  const before = await choices.boundingBox();
  await page.clock.runFor(144);
  await expect(spoken).toHaveText("You’r");
  if (hasTouch) {
    const bounds = await choices.locator("button").first().boundingBox();
    if (!bounds) {
      throw new Error("Missing choice");
    }

    await page.touchscreen.tap(bounds.x + 20, bounds.y + 15);
  } else {
    await page.keyboard.press("Space");
  }

  await expect(spoken).toContainText("crisp rice");
  expect(await choices.boundingBox()).toEqual(before);
  await page
    .getByText("Do you still have my little bowl?", { exact: true })
    .click();
  await expect(spoken).toHaveText("O");
  await page.locator("#reveal").click();
  await expect(spoken).toContainText("You were six");
  await page.getByText("Keep talking", { exact: true }).click();
  await expect(spoken).toContainText("crisp rice");
  await page.keyboard.press("Escape");
  await talk.click();
  await page.clock.runFor(3000);
  await expect(spoken).toContainText("bottom of the pot.");
  await expect(choices).not.toHaveAttribute("inert", "");
});

test("speed changes apply mid-line and survive reloading", async ({ page }) => {
  await page.goto("/");
  await enterVillage(page);
  await page.locator("#language").selectOption("ko");
  await page.locator("#talk").click();
  const speed = page.locator("#text-speed");
  await expect(speed).toHaveValue("normal");
  await speed.selectOption("slow");
  await speed.selectOption("instant");
  await expect(page.locator("#spoken")).toHaveText(/일어.*[.?!]/u);
  await expect(page.locator("#reveal")).toBeHidden();
  await page.reload();
  await enterVillage(page);
  await page.locator("#talk").click();
  await expect(speed).toHaveValue("instant");
  await expect(page.locator("#reveal")).toBeHidden();
});
