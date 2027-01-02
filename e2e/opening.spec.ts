import { sculpt } from "./workshop";
import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "reduce" });
test("make Mother's needle bowl, resume at the wheel and wake up in the village", async ({
  page,
  hasTouch,
}) => {
  test.setTimeout(90000);
  const press = async (selector: string) => {
    const button = page.locator(selector);
    if (hasTouch) {
      await button.tap();
    } else {
      await button.click();
    }
  };

  const visit = async (name: string) => {
    if (hasTouch) {
      await press("#destination");
    } else {
      await page.keyboard.press("e");
    }

    await expect(page.locator("#destination")).toHaveText("Talk · " + name, {
      timeout: 20000,
    });
    await press("#destination");
    await expect(page.locator("#speaker")).toHaveText(name);
    await press("#next-line");
  };

  await page.goto("/");
  await expect(page.locator("#continue")).toBeDisabled();
  await press("#new-game");
  await expect(page.locator("#passage")).toContainText("Age six");
  await press("#advance");
  await visit("Mother");
  await visit("Father");
  await expect(page.locator("#workshop-hint")).toBeVisible();
  await sculpt(page, hasTouch);
  await page.keyboard.press("Escape");
  await press("#continue");
  await expect(page.locator("#workshop-finish")).toBeEnabled();
  await press("#workshop-finish");
  await press("#advance");
  await visit("Mother");
  await expect(page.locator("#passage")).toContainText("Age eighteen");
  await press("#advance");
  await expect(page.locator("#talk")).toBeVisible();
  await press("#menu");
  await expect(page.locator("#continue")).toBeEnabled();
  page.once("dialog", (dialog) => {
    void dialog.dismiss();
  });
  await press("#new-game");
  await press("#continue");
  await expect(page.locator("#talk")).toBeVisible();
});
