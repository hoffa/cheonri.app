import { test, expect } from "@playwright/test";

test.use({ reducedMotion: "reduce" });

test("work, cross the steps, resume on the bridge and complete both errands", async ({
  page,
  hasTouch,
}) => {
  test.setTimeout(60000);
  const hit = async (name: string | RegExp) => {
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
  await hit("Talk · Mother");
  await hit("Who needs help on the road?");
  await hit("See you later");
  await hit(/^Walk to Yeon/);
  const road = page.locator("#road");
  await expect(road).toBeHidden({ timeout: 14000 });
  await hit("Talk · Yeon");
  await hit("Sort paper · 1 hour · +2 coins");
  await hit("Keep talking");
  await hit("Carry mulberry paper · 5 coins");
  await hit("See you later");
  await jump("Bridge steps");
  await hit(/^Walk to Yun/);
  await expect(road).toHaveText(/Stop walking · 4\d m/, { timeout: 10000 });
  await hit(/^Stop walking/);
  await page.reload();
  await expect(road).toHaveText(/Walk to Yun · 4\d m/);
  await expect(page.locator("#journey")).toContainText("Mulberry paper");
  await jump("Yun 6h");
  await hit("Talk · Yun");
  await hit("Deliver mulberry paper · +5 coins");
  await hit("Keep talking");
  await hit("Carry practice sheets · 3 coins");
  await hit("See you later");
  await jump("Yeon 7h");
  await hit("Talk · Yeon");
  await hit("Deliver practice sheets · +3 coins");
  await hit("See you later");
  await expect(page.locator("#journey")).toContainText("10 coins");
});
