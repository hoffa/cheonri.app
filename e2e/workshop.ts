import { expect, type Page } from "@playwright/test";
import type { Point } from "../simulation/point";

export async function stroke(page: Page, touch: boolean, points: Point[]) {
  const size = page.viewportSize();
  if (!size) {
    throw new Error("Missing viewport");
  }

  const scale = Math.min(size.width, size.height) / 300;
  const session = touch ? await page.context().newCDPSession(page) : undefined;
  for (const [i, p] of points.entries()) {
    const x = size.width / 2 + p.x * scale;
    const y = size.height / 2 + p.y * scale;
    if (session) {
      await session.send("Input.dispatchTouchEvent", {
        type: i === 0 ? "touchStart" : "touchMove",
        touchPoints: [{ x, y }],
      });
    } else {
      await page.mouse.move(x, y);
      if (i === 0) {
        await page.mouse.down();
      }
    }
  }

  if (session) {
    await session.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    await session.detach();
  } else {
    await page.mouse.up();
  }
}

export async function sculpt(page: Page, touch: boolean) {
  await expect(page.locator("#workshop-title")).toHaveText("Pottery");
  await stroke(page, touch, [
    { x: 60, y: 0 },
    { x: 84, y: 0 },
  ]);
  await expect(page.locator("#workshop-finish")).toBeEnabled();
}
