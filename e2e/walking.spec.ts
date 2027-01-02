import { worldSize } from "../pixels";
import { enterVillage } from "./village";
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
          if ((data[3] ?? 0) === 0) {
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
  await enterVillage(page);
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
  const pixelDifference = (
    previous: typeof start,
    { pixels }: typeof start,
  ) => {
    return (
      pixels.filter((p, i) => p !== previous.pixels[i]).length / pixels.length
    );
  };

  await expect
    .poll(async () => pixelDifference(start, await sample(page)))
    .toBeGreaterThan(0.2);
  await expect(hint).toBeVisible();

  // Exercise the real save handler so ambient motion and camera easing
  // cannot masquerade as a player who kept walking after release.
  async function playerPose() {
    return page.evaluate(() => {
      window.dispatchEvent(new Event("pagehide"));

      return localStorage.getItem("cheonri.position");
    });
  }

  const rotated = await sample(page);
  const origin = await playerPose();
  expect(origin).not.toBeNull();
  if (hasTouch) {
    await touch("touchStart", [100]);
    await touch("touchMove", [158]);
  } else {
    await page.keyboard.down("d");
  }

  await expect(hint).toBeHidden();
  await expect
    .poll(async () => pixelDifference(rotated, await sample(page)))
    .toBeGreaterThan(0.1);
  if (hasTouch) {
    await touch("touchEnd", []);
  } else {
    await page.keyboard.up("d");
  }

  await sample(page);
  const stopped = await playerPose();
  expect(stopped).not.toBeNull();
  expect(stopped).not.toBe(origin);
  for (let i = 0; i < 3; i++) {
    await sample(page);
    expect(await playerPose()).toBe(stopped);
  }

  expect(errors).toEqual([]);
});

test("mix clothing and features, cancel drafts and keep saved choices on reload", async ({
  page,
  hasTouch,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await enterVillage(page);
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });

  async function choose(name: string) {
    if (hasTouch) {
      await button(name).tap();
    } else {
      await button(name).click();
    }
  }

  const wardrobe = page.getByRole("dialog");
  const preview = wardrobe.locator("#portrait canvas");
  const before = await sample(page);
  await choose("Wardrobe");
  const opening = await preview.screenshot();
  await choose("Chima");
  await choose("Berry · Plum");
  expect(await preview.screenshot()).not.toEqual(opening);
  await choose("Jeogori");
  await choose("Undyed hemp");
  await choose("Indigo · Saekdong");
  await choose("Baji");
  await choose("Ink · Brocade");
  await choose("Character");
  await choose("Twin buns");
  await choose("Skin tone");
  await choose("Amber");
  await choose("Hair ornaments");
  await choose("Gold");
  await choose("Face");
  await choose("Smiling");
  await choose("Eyebrows");
  await choose("Arched");
  await choose("Cheek rouge");
  await choose("Yeonji");
  await choose("Lip rouge");
  await choose("Coral");
  await choose("Items");
  await choose("Gat");
  await choose("Waist");
  await choose("Bokjumeoni · Berry");
  await choose("Jangdo · Pine");
  await choose("Norigae · Jade");
  const jade = await preview.screenshot();
  await choose("Norigae · Butterfly");
  expect(await preview.screenshot()).not.toEqual(jade);
  const front = await preview.screenshot();
  const { x, y } = await preview.evaluate((node) => {
    const rect = node.getBoundingClientRect();

    return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
  });
  if (hasTouch) {
    const session = await page.context().newCDPSession(page);
    await session.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ x, y }],
    });
    for (const dx of [16, 32, 48, 67]) {
      await session.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [{ x: x + dx, y }],
      });
    }

    expect(await preview.screenshot()).not.toEqual(front);
    await session.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    await session.detach();
  } else {
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 67, y, { steps: 4 });
    await page.mouse.up();
  }

  expect(await preview.screenshot()).not.toEqual(front);
  await choose("Save look");
  await expect(wardrobe).toBeHidden();
  await expect(page.locator("body > canvas")).toHaveAttribute(
    "width",
    String(before.width),
  );
  await page.evaluate(
    () =>
      new Promise((resolve) => {
        requestAnimationFrame(resolve);
      }),
  );
  const after = await sample(page);
  expect(after.pixels).not.toEqual(before.pixels);
  await page.reload();
  await enterVillage(page);
  await choose("Wardrobe");
  const selected = async (name: string) =>
    expect(button(name)).toHaveAttribute("aria-pressed", "true");
  await selected("Indigo · Saekdong");
  await choose("Baji");
  await selected("Ink · Brocade");
  await choose("Face");
  await selected("Smiling");
  await choose("Eyebrows");
  await selected("Arched");
  await choose("Cheek rouge");
  await selected("Yeonji");
  await choose("Lip rouge");
  await selected("Coral");
  await choose("Items");
  await selected("Gat");
  await choose("Waist");
  await selected("Norigae · Butterfly");
  await choose("Character");
  await selected("Twin buns");
  await choose("Skin tone");
  await selected("Amber");
  await choose("Hair ornaments");
  await selected("Gold");
  await choose("Hair");
  await choose("Short");
  await choose("Cancel");
  await choose("Wardrobe");
  await selected("Twin buns");
  await page.keyboard.press("Escape");
  await expect(wardrobe).toBeHidden();
  await page.keyboard.down("d");
  await expect(page.locator("#hint")).toBeHidden();
  await page.keyboard.up("d");
  expect(errors).toEqual([]);
});

test("Korean labels and language preference follow the player across reloads", async ({
  page,
}) => {
  await page.goto("/");
  await enterVillage(page);
  await page.getByRole("combobox", { name: "Language" }).selectOption("ko");
  await page.getByRole("button", { name: "옷장" }).click();
  await page.getByRole("button", { name: "바지", exact: true }).click();
  await page.getByRole("button", { name: "먹색", exact: true }).click();
  await page.getByRole("button", { name: "장신구" }).click();
  await page.getByRole("button", { name: "허리 장식" }).click();
  await page.getByRole("button", { name: "복주머니 · 먹색" }).click();
  await page.getByRole("button", { name: "저장하기" }).click();
  await page.reload();
  await enterVillage(page);
  await expect(page.locator("html")).toHaveAttribute("lang", "ko");
  await page.getByRole("combobox", { name: "언어" }).selectOption("en");
  await page.getByRole("button", { name: "Wardrobe" }).click();
  await page.getByRole("button", { name: "Baji" }).click();
  await expect(
    page.getByRole("button", { name: "Ink", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Items" }).click();
  await page.getByRole("button", { name: "Waist" }).click();
  await expect(
    page.getByRole("button", { name: "Bokjumeoni · Ink", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
});

test("season previews repaint the world and reset on reload", async ({
  page,
}) => {
  await page.goto("/");
  await enterVillage(page);
  const season = page.getByRole("combobox", { name: "Season" });
  const spring = await sample(page);
  for (const id of ["summer", "autumn", "winter", "spring"]) {
    await season.selectOption(id);
    const next = await sample(page);
    const delta =
      next.pixels.filter((pixel, i) => pixel !== spring.pixels[i]).length /
      next.pixels.length;
    if (id === "spring") {
      expect(delta).toBeLessThan(0.05);
    } else {
      expect(delta).toBeGreaterThan(0.1);
    }
  }

  await season.selectOption("winter");
  await page.getByRole("combobox", { name: "Language" }).selectOption("ko");
  await expect(page.getByRole("combobox", { name: "계절" })).toHaveValue(
    "winter",
  );
  await page.reload();
  await enterVillage(page);
  await expect(page.getByRole("combobox", { name: "계절" })).toHaveValue(
    "spring",
  );
});

test("preview companions, save a tabby and soft eyes, and cancel a swap", async ({
  page,
  hasTouch,
}) => {
  await page.goto("/");
  await enterVillage(page);
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });

  async function choose(name: string) {
    if (hasTouch) {
      await button(name).tap();
    } else {
      await button(name).click();
    }
  }

  await choose("Wardrobe");
  await choose("Face");
  await choose("Almond");
  const preview = page.locator("#portrait canvas");
  const up = await preview.screenshot();
  await choose("Soft");
  expect(await preview.screenshot()).not.toEqual(up);
  await choose("Pets");
  const cream = await preview.screenshot();
  await choose("Black Sapsali");
  const black = await preview.screenshot();
  expect(black).not.toEqual(cream);
  await choose("Long-haired Chihuahua");
  const dog = await preview.screenshot();
  expect(dog).not.toEqual(black);
  await choose("Ginger tabby");
  expect(await preview.screenshot()).not.toEqual(dog);
  expect(await preview.screenshot()).not.toEqual(black);
  await choose("Save look");
  await page.reload();
  await enterVillage(page);
  await choose("Wardrobe");
  await choose("Face");
  await expect(button("Soft")).toHaveAttribute("aria-pressed", "true");
  await choose("Pets");
  await expect(button("Ginger tabby")).toHaveAttribute("aria-pressed", "true");
  await choose("Cream Sapsali");
  await choose("Cancel");
  await choose("Wardrobe");
  await expect(button("Ginger tabby")).toHaveAttribute("aria-pressed", "true");
  await choose("Cancel");
  await page.keyboard.down("d");
  await expect(page.locator("#hint")).toBeHidden();
  await page.keyboard.up("d");
});
test("winter caps cover hair ornaments until the player selects a pin", async ({
  page,
}) => {
  await page.goto("/");
  await enterVillage(page);
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  const choose = async (name: string) => button(name).click();
  await choose("Wardrobe");
  await choose("Items");
  const preview = page.locator("#portrait canvas");
  await choose("Jobawi");
  const cap = await preview.screenshot();
  await choose("Ayam");
  expect(await preview.screenshot()).not.toEqual(cap);
  await choose("Character");
  await choose("Hair ornaments");
  await choose("Binyeo");
  const pin = await preview.screenshot();
  await choose("Daenggi");
  expect(await preview.screenshot()).not.toEqual(pin);
  await choose("Items");
  await expect(button("Bareheaded")).toHaveAttribute("aria-pressed", "true");
  await choose("Jobawi");
  await choose("Save look");
  await page.reload();
  await enterVillage(page);
  await choose("Wardrobe");
  await choose("Items");
  await expect(button("Jobawi")).toHaveAttribute("aria-pressed", "true");
  await choose("Character");
  await choose("Hair ornaments");
  await expect(button("Daenggi")).toHaveAttribute("aria-pressed", "true");
});
test("courtyard music is opt-in, plays and pauses on both control schemes", async ({
  page,
  hasTouch,
}) => {
  await page.goto("/");
  await enterVillage(page);
  const button = page.getByRole("button", { name: "Music" });
  const audio = page.locator("audio");
  await expect(audio).not.toHaveAttribute("src", /.+/);
  const toggle = async () => {
    if (hasTouch) {
      await button.tap();
    } else {
      await button.click();
    }
  };

  await toggle();
  await expect(button).toHaveAttribute("aria-pressed", "true");
  await expect
    .poll(() => audio.evaluate((node: HTMLAudioElement) => node.currentTime))
    .toBeGreaterThan(0);
  await toggle();
  await expect(audio).toHaveJSProperty("paused", true);
  await expect(button).toHaveAttribute("aria-pressed", "false");
});

test("the wardrobe uses the shared pixel style and restores world framing", async ({
  page,
}) => {
  await page.goto("/");
  await enterVillage(page);
  const canvas = page.locator("body > canvas");
  await expect(page.locator("#resolution")).toHaveCount(0);
  const family = await page
    .locator("#language")
    .evaluate((node) => getComputedStyle(node).fontFamily);
  await expect(page.locator("#edit")).toHaveCSS("font-family", family);
  const initial = await canvas.getAttribute("height");
  await expect(canvas).toHaveCSS("image-rendering", "pixelated");
  await page.getByRole("button", { name: "Wardrobe" }).click();
  const portrait = page.locator("#portrait canvas");
  const viewport = page.viewportSize();
  if (!viewport) {
    throw new Error("Missing viewport");
  }

  const difference = (density = Number(initial) / viewport.height) =>
    portrait.evaluate(
      (node: HTMLCanvasElement, ratio) =>
        Math.abs(node.width - node.getBoundingClientRect().width * ratio),
      density,
    );
  await expect.poll(() => difference()).toBeLessThanOrEqual(0.51);
  const rotated = { width: viewport.height, height: viewport.width };
  await page.setViewportSize(rotated);
  const density =
    worldSize(rotated.width / rotated.height).height / rotated.height;
  await expect.poll(() => difference(density)).toBeLessThanOrEqual(0.51);
  await page.setViewportSize(viewport);
  await expect.poll(() => difference()).toBeLessThanOrEqual(0.51);
  await expect(portrait).toHaveCSS("image-rendering", "pixelated");
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(canvas).toHaveAttribute("height", String(initial));
});
