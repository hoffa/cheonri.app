import { enterVillage } from "./village";
import { test, expect, type Page } from "@playwright/test";

test.use({ reducedMotion: "reduce" });

function inputs(page: Page, touch: boolean) {
  const hit = async (name: string | RegExp) => {
    const button = page.getByRole("button", { name, exact: true });
    if (touch) {
      await button.tap();
    } else {
      await button.click();
    }
  };

  const shape = async () => {
    // Freeze only the timing challenge so CI load cannot push a tap into the red.
    const now = await page.evaluate(() => Date.now());
    await page.clock.pauseAt(new Date(now + 2000));
    await hit("Shape a bowl");
    await expect(page.locator("#wheel button")).toHaveAccessibleDescription(
      /jade band.*collapse the clay/,
    );
    for (const [i, ms] of [710, 580, 490].entries()) {
      const button = page.locator("#wheel button");
      await expect(button).toContainText(String(i + 1) + " / 3");
      await page.clock.fastForward(ms);
      const x = Number(await page.locator("#wheel circle").getAttribute("cx"));
      expect(Math.abs(x - 140)).toBeLessThan(20);
      if (touch) {
        await button.tap();
      } else {
        await button.click();
      }
    }

    await page.clock.resume();
    await expect(page.locator("#wheel")).toBeHidden();
  };

  return { hit, shape };
}

test("walk to the kiln, shape a bowl, keep it through reload, gift it and hear Father's reaction", async ({
  page,
  hasTouch,
}) => {
  await page.clock.install();
  const { hit, shape } = inputs(page, hasTouch);
  await page.goto("/");
  await enterVillage(page);
  await hit("Talk · Mother");
  await hit("Does Father need a hand?");
  await expect(page.locator("#line")).toContainText("kiln");
  await hit("See you later");
  await expect(page.locator("#journey")).toContainText("→ Father");
  const session = await page.context().newCDPSession(page);

  async function walkEast() {
    if (hasTouch) {
      for (const type of ["touchStart", "touchMove"] as const) {
        await session.send("Input.dispatchTouchEvent", {
          type,
          touchPoints: [
            {
              x: type === "touchStart" ? 100 : 190,
              y: type === "touchStart" ? 440 : 464,
            },
          ],
        });
      }
    } else {
      // Straighten the opening 15 degree view for a keyboard walk down the lane.
      await page.mouse.move(200, 320);
      await page.mouse.down();
      await page.mouse.move(237, 320);
      await page.mouse.up();
      await page.keyboard.down("d");
    }

    await expect(
      page.getByRole("button", { name: "Talk · Father" }),
    ).toBeVisible({
      timeout: 12000,
    });
    if (hasTouch) {
      await session.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [],
      });
    } else {
      await page.keyboard.up("d");
    }
  }

  await walkEast();
  await hit("Talk · Father");
  await shape();
  await hit("Keep my bowl");
  await page.reload();
  await enterVillage(page);
  await expect(page.locator("#journey")).toContainText("Clay bowl");
  await expect(page.locator("#talk")).toHaveText("Talk · Father");
  await page.locator("#road").click();
  await expect(page.locator("#road")).toBeHidden({ timeout: 10000 });
  await hit("Talk · Mother");
  await hit("Give my bowl to Mother");
  await expect(page.locator("#line")).toContainText("table");
  await hit("See you later");
  await page.reload();
  await enterVillage(page);
  await hit("Talk · Mother");
  await expect(page.locator("#line")).toContainText("sparrow");
  await expect(page.getByText("Give my bowl to Mother")).toHaveCount(0);
  await hit("See you later");
  await walkEast();
  await hit("Talk · Father");
  await hit("Sleep until morning");
  await expect(page.locator("#village-time")).toContainText("Day 2");
  await hit("Talk · Father");
  await expect(page.locator("#line")).toContainText("little circle");
});
test("the isolated workshop can sell, spend, and run a Korean lesson", async ({
  page,
  hasTouch,
}) => {
  await page.clock.install();
  const { hit, shape } = inputs(page, hasTouch);
  await page.goto("/?playground");
  const jump = async (label: string) => {
    await page.locator("summary").click();
    await hit(label);
  };

  await jump("Spawn bowl");
  await jump("Bori 7h");
  await hit("Talk · Bori");
  await hit("Sell for 5 coins");
  await hit("See you later");
  await jump("Father 6h");
  await hit("Talk · Father");
  await shape();
  await hit("Keep talking");
  await hit("Jade glaze · 2 coins");
  await hit("See you later");
  await expect(page.locator("#journey")).toContainText("3 coins");
  await page.reload();
  await expect(page.locator("#journey")).toContainText("Jade bowl");
  await page.locator("#language").selectOption("ko");
  await jump("Play pottery");
  await expect(page.locator("#wheel")).toContainText("굽 잡기");
  await page.keyboard.press("Escape");
  await page.goto("/");
  await enterVillage(page);
  await expect(page.locator("#journey")).toBeHidden();
});
test("the hand lantern toggles separately from daylight and from playground saves", async ({
  page,
  hasTouch,
}) => {
  const { hit } = inputs(page, hasTouch);
  await page.goto("/");
  await enterVillage(page);
  await hit("Hand lantern");
  await page.reload();
  await enterVillage(page);
  const lamp = page.locator("#lantern");
  await expect(lamp).toHaveAttribute("aria-pressed", "true");
  await page.goto("/?playground");
  await expect(lamp).toHaveAttribute("aria-pressed", "false");
  await page.locator("summary").click();
  await hit("Mother 0h");
  await expect(page.locator("#village-time")).toContainText("00:");
  await hit("Hand lantern");
  await expect(lamp).toHaveAttribute("aria-pressed", "true");
  await hit("Hand lantern");
  await expect(lamp).toHaveAttribute("aria-pressed", "false");
});
