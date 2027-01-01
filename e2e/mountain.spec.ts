import { test, expect } from "@playwright/test";
test("take the west trail, stop, resume and descend from the summit", async ({
  page,
  hasTouch,
}) => {
  test.setTimeout(60000);
  await page.goto("/?playground");
  const press = async (selector: string) => {
    const control = page.locator(selector);
    if (hasTouch) {
      await control.tap();
    } else {
      await control.click();
    }
  };
  const road = page.locator("#road");
  const clock = page.locator("#village-time");
  await press("#summit");
  await expect(road).toContainText("Stop walking");
  await press("#road");
  await press("summary");
  await press('#playground button:text-is("Trailhead")');
  await press("#summit");
  await expect(clock).toContainText(/↑[1-9]\d* m/u, { timeout: 10000 });
  await press("#road");
  await expect(road).toContainText("Walk home");
  await page.reload();
  await expect(clock).toContainText("Mountain trail");
  await expect(road).toContainText("Walk home");
  await press("summary");
  await press('#playground button:text-is("Azalea field")');
  await expect(clock).toContainText("Azalea field");
  await press("summary");
  await press('#playground button:text-is("Summit")');
  await expect(clock).toContainText("Summit  ↑712 m", { useInnerText: true });
  await expect(page.locator("#summit")).toBeHidden();
  await page.locator("#season").selectOption("winter");
  await page.locator("#language").selectOption("ko");
  await expect(clock).toContainText("정상");
  await press("#road");
  await expect(page.locator("#summit")).toBeHidden();
  await expect(clock).toContainText("정상길");
  await press("#road");
  await expect(page.locator("#summit")).toContainText("정상까지");
});
