import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "reduce" });
test("feed, trade, return at dusk and share the market treats with both parents", async ({
  page,
  hasTouch,
}) => {
  const hit = async (name: string) => {
    const button = page.getByRole("button", { name, exact: true });
    if (hasTouch) {
      await button.tap();
    } else {
      await button.click();
    }
  };

  const jump = async (name: string) => {
    await page.locator("summary").click();
    await hit(name);
  };

  await page.goto("/?playground");
  await jump("Market day");
  await hit("Feed pet");
  await expect(page.locator("#feed")).toBeDisabled();
  await hit("Talk · Bori");
  for (const command of [
    "Sell for 5 coins",
    "Buy Yakgwa · 1 coin",
    "Buy Barley tea · 2 coins",
  ]) {
    await hit(command);
    await hit("Keep talking");
  }

  await hit("Help pack up until dusk");
  await hit("See you later");
  await expect(page.locator("#journey")).toContainText("2 coins");
  await expect(page.locator("#village-time")).toContainText("18:");
  await page.reload();
  await expect(page.locator("#feed")).toBeHidden();
  await expect(page.locator("#journey")).toContainText("Yakgwa");
  await jump("Mother 19h");
  await hit("Talk · Mother");
  await hit("Give Mother the yakgwa");
  await hit("Keep talking");
  await hit("Gather for supper at home");
  await hit("Pour the barley tea");
  await expect(page.locator("#speaker")).toContainText("Father");
  await hit("Share the yakgwa");
  await expect(page.locator("#line")).toContainText("bigger piece");
  await hit("See you later");
  await jump("Next morning");
  await expect(page.locator("#feed")).toBeVisible();
  await hit("Talk · Mother");
  await expect(page.locator("#line")).toContainText("last piece");
});
