import type { Page } from "@playwright/test";

// Advance the real walker in reproducible increments. Freeze between frames
// so screenshot latency never changes where the next sample is taken.
async function advance(page: Page, steps: number) {
  await page.evaluate(async (count) => {
    for (let i = 0; i < count; i++) {
      window.review.frozenAt = (window.review.frozenAt ?? 0) + 100;
      await new Promise(requestAnimationFrame);
    }
  }, steps);
}

export async function forestWalk(page: Page, prefix: string) {
  await page.goto("https://game.test/?playground");
  const woods = page.locator('#playground button:text-is("North woods")');
  // Historical comparison builds may predate this playground stop.
  if ((await woods.count()) === 0) {
    return;
  }

  await page.locator("summary").click();
  await woods.click();
  await page.locator("#view").click();
  await advance(page, 10);
  // The pine just right of centre crossed the old detail boundary between
  // steps 17 and 18. Approach and retrace that stretch at normal walking speed.
  let frame = 0;
  for (const key of ["w", "s"]) {
    await page.keyboard.down(key);
    await advance(page, key === "w" ? 15 : 0);
    for (let i = 0; i < 4; i++) {
      await advance(page, 1);
      await page.screenshot({
        path: prefix + "-forest-" + String(++frame) + ".png",
      });
    }

    await page.keyboard.up(key);
  }
}
