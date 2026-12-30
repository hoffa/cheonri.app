import { renderBudgets } from "../tests/render-budgets";
import { test, expect, type Page } from "@playwright/test";

// Read actual game pixels in the same animation frame as the render, before
// the browser discards WebGL's back buffer. Never enable readback in the game.
async function sample(page: Page) {
  return page.evaluate(
    () =>
      new Promise<{
        width: number;
        height: number;
        colors: number;
        pixels: number[];
      }>((resolve, reject) => {
        const canvas = document.querySelector("canvas");
        const gl = canvas?.getContext("webgl2");
        if (!canvas || !gl) {
          reject(new Error("WebGL 2 unavailable"));
          return;
        }
        const { width, height } = canvas;
        const data = new Uint8Array(width * height * 4);
        function read() {
          if (!gl) {
            return;
          }
          gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, data);
          if (!data[3]) {
            requestAnimationFrame(read);
            return;
          }
          const pixels = [];
          for (let i = 0; i < data.length; i += 16) {
            const r = data[i] ?? 0;
            const g = data[i + 1] ?? 0;
            const b = data[i + 2] ?? 0;
            pixels.push(r * 65536 + g * 256 + b);
          }
          resolve({
            width,
            height,
            colors: new Set(pixels).size,
            pixels,
          });
        }
        requestAnimationFrame(read);
      }),
  );
}

test("the courtyard renders, rotates and responds to walking", async ({
  page,
  hasTouch,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") {
      errors.push(msg.text());
    }
  });
  page.on("response", (response) => {
    if (response.status() >= 400) {
      errors.push(response.url());
    }
  });
  await page.goto("/");
  await expect(page).toHaveTitle(/Cheonri/);
  const hint = page.locator("#hint");
  await expect(hint).toBeVisible();
  const start = await sample(page);
  expect(start.colors).toBeGreaterThan(30);
  expect(start.width * start.height).toBeLessThan(renderBudgets.framePixels);

  const session = await page.context().newCDPSession(page);
  async function touch(
    type: "touchStart" | "touchMove" | "touchEnd",
    xs: number[],
  ) {
    await session.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: xs.map((x, id) => ({ x, y: 480, id })),
    });
  }
  if (hasTouch) {
    await touch("touchStart", [70, 140]);
    await touch("touchMove", [192, 262]);
    await touch("touchEnd", []);
  } else {
    await page.mouse.move(180, 300);
    await page.mouse.down();
    await page.mouse.move(400, 300);
    await page.mouse.up();
  }
  // Ambient smoke changes a few pixels even when the world is stationary.
  const difference = async (previous: typeof start) => {
    const { pixels } = await sample(page);
    return (
      pixels.filter((p, i) => p !== previous.pixels[i]).length / pixels.length
    );
  };
  await expect.poll(() => difference(start)).toBeGreaterThan(0.2);
  await expect(hint).toBeVisible();
  const rotated = await sample(page);
  if (hasTouch) {
    await touch("touchStart", [100]);
    await touch("touchMove", [158]);
  } else {
    await page.keyboard.down("d");
  }
  await expect(hint).toBeHidden();
  await expect.poll(() => difference(rotated)).toBeGreaterThan(0.1);
  if (hasTouch) {
    await touch("touchEnd", []);
  } else {
    await page.keyboard.up("d");
  }
  const stopped = await sample(page);
  expect(await difference(stopped)).toBeLessThan(0.05);
  expect(errors).toEqual([]);
});
