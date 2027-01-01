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

test("rotate into landscape view and resume a walk away from all roads", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/?playground");
  await page.locator("summary").click();
  await page.getByRole("button", { name: "North woods", exact: true }).click();
  const clock = page.locator("#village-time");
  await expect(clock).toContainText("North woods");
  await expect(clock).toContainText("Path");
  await expect(page.locator("#summit")).toBeHidden();
  const view = page.locator("#view");
  await view.click();
  await expect(view).toHaveAttribute("aria-pressed", "true");
  await page.locator("#season").selectOption("winter");
  const bearing = async () => (await clock.innerText()).split("Path").at(-1);
  const start = await bearing();
  await page.keyboard.down("KeyW");
  await expect.poll(bearing).not.toBe(start);
  await page.keyboard.up("KeyW");
  await page.reload();
  await expect(clock).toContainText("North woods");
  await expect(clock).toContainText("Path");
  expect(errors).toEqual([]);
});
