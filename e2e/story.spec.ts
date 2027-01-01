import { enterVillage } from "./village";
import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "reduce" });

test("talk, give a keepsake, continue the next morning and keep sandbox state separate", async ({
  page,
  hasTouch,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const choose = async (name: string) => {
    const button = page.getByRole("button", { name, exact: true });
    if (hasTouch) {
      await button.tap();
    } else {
      await button.click();
    }
  };

  await page.goto("/");
  await enterVillage(page);
  if (hasTouch) {
    await choose("Talk · Mother");
  } else {
    await page.keyboard.press("e");
  }

  const line = page.locator("#line");
  await expect(line).toContainText("crisp rice");
  await choose("Do you still have my little bowl?");
  await expect(line).toContainText("You were six");
  await choose("Keep talking");
  await choose("Give · Embroidered pouch");
  await expect(line).toContainText("tie it on");
  await choose("See you later");
  await page.reload();
  await enterVillage(page);
  await choose("Talk · Mother");
  await expect(line).toContainText("tiny stitches");
  await expect(page.locator("#responses .gift")).toHaveCount(0);
  await choose("See you later");
  await page.goto("/?playground");
  await choose("Talk · Mother");
  await choose("Give · Embroidered pouch");
  await choose("See you later");
  await page.locator("summary").click();
  await choose("Next morning");
  await choose("Talk · Mother");
  await expect(line).toContainText("cloth seller");
  await choose("See you later");
  await page.locator("summary").click();
  await choose("Reset story");
  await page.locator("summary").click();
  await choose("Mother 16h");
  await choose("Talk · Mother");
  await expect(line).toContainText("ripples");
  await expect(page.locator(".gift")).toBeVisible();
  await page.goto("/");
  await enterVillage(page);
  await page.locator("#language").selectOption("ko");
  await choose("대화 · 어머니");
  await expect(line).toContainText("고운 땀");
  expect(errors).toEqual([]);
});
