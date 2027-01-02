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

export async function shapeSection(page: Page, touch: boolean, index: number) {
  const section = [
    { x: 43, y: 55 },
    { x: 79, y: 4 },
    { x: 96, y: -58 },
  ][index];
  if (!section) {
    throw new Error("Unknown section");
  }

  await expect(page.locator("canvas")).toHaveAccessibleName(
    new RegExp(String(index + 1) + " / 3"),
  );
  await stroke(page, touch, [{ x: section.x - 10, y: section.y }, section]);
}
