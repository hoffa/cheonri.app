import { test, expect } from "@playwright/test";
import { installProbe } from "../review/probe";
import { explorationBudgets, renderBudgets } from "../tests/render-budgets";

test("zoom and tilt stay within the rendering budget through village, woods and summit", async ({
  page,
  hasTouch,
}) => {
  test.setTimeout(60000);
  await page.addInitScript(installProbe);
  await page.goto("/?playground");
  await page.evaluate(() => {
    window.review.frozenAt = null;
  });
  const canvas = page.locator("body > canvas");
  const dimensions = () =>
    canvas.evaluate((el) => [
      el.getAttribute("width"),
      el.getAttribute("height"),
    ]);
  const initial = await dimensions();
  expect(Number(initial[0]) * Number(initial[1])).toBeLessThan(
    renderBudgets.framePixels,
  );

  async function measure() {
    // Measure settled frames, keeping test instrumentation out of the game.
    const start = await page.evaluate(() => performance.now());
    await page.waitForFunction(
      (t) => (window.review.frames.at(-1)?.time ?? 0) > t + 900,
      start,
    );
    const frame = await page.evaluate(() => window.review.frames.at(-1));
    if (!frame) {
      throw new Error("No WebGL frame");
    }

    expect(await dimensions()).toEqual(initial);
    expect(frame.triangles).toBeGreaterThan(10000);

    return frame;
  }

  async function check(place: keyof typeof explorationBudgets) {
    const sample = await measure();
    const budget = explorationBudgets[place];
    expect(sample.draws, place).toBeLessThanOrEqual(budget.draws);
    expect(sample.triangles, place).toBeLessThanOrEqual(budget.triangles);

    return sample;
  }

  const opening = await measure();
  const session = await page.context().newCDPSession(page);

  async function gesture(span: number, y: number) {
    for (const type of ["touchStart", "touchMove", "touchEnd"] as const) {
      const moving = type === "touchMove";
      await session.send("Input.dispatchTouchEvent", {
        type,
        touchPoints:
          type === "touchEnd"
            ? []
            : [-1, 1].map((sign, id) => ({
                id,
                x: 190 + sign * (moving ? span : 128),
                y: moving ? y : 360,
              })),
      });
    }
  }

  if (hasTouch) {
    await gesture(32, 360);
  } else {
    await page.mouse.move(580, 310);
    await page.mouse.wheel(0, 1400);
  }

  const wide = await check("village");
  expect(wide.triangles).toBeGreaterThan(opening.triangles * 1.25);
  if (hasTouch) {
    await gesture(128, 580);
  } else {
    await page.mouse.down();
    await page.mouse.move(580, 540);
    await page.mouse.up();
  }

  const tilted = await check("village");
  expect(tilted.triangles).not.toEqual(wide.triangles);
  await page.getByRole("button", { name: "Reset camera" }).click();
  const reset = await measure();
  expect(Math.abs(reset.triangles - opening.triangles)).toBeLessThan(3000);
  await page.locator("#view").click();
  if (hasTouch) {
    await gesture(32, 360);
  } else {
    await page.mouse.move(580, 310);
    await page.mouse.wheel(0, 1400);
  }

  await check("village");

  async function visit(name: string) {
    await page.locator("summary").click();
    await page.getByRole("button", { name, exact: true }).click();
  }

  await visit("North woods");
  await check("woods");
  await visit("Summit");
  await page.locator("#reset-view").click();
  await page.locator("#view").click();
  await check("summit");
});
