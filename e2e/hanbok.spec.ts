import { expect, test } from "@playwright/test";
import { enterVillage } from "./village";

test("mix everyday garments, switch to baji and recover custom fabric after reload", async ({
  page,
  hasTouch,
}) => {
  await page.goto("/");
  await enterVillage(page);
  const option = (name: string) =>
    page.getByRole("button", { name, exact: true });

  async function pick(name: string) {
    const item = option(name);
    if (hasTouch) {
      await item.tap();
    } else {
      await item.click();
    }
  }

  await pick("Wardrobe");
  await pick("Skirt · Plum");
  await pick("Jacket · Indigo");
  const canvas = page.locator("#portrait canvas");
  const original = await canvas.screenshot();
  await pick("Jacket · Unbleached cotton");
  await pick("Skirt · Deep indigo cotton");
  const everyday = await canvas.screenshot();
  expect(everyday).not.toEqual(original);
  await pick("Pants · Baji");
  await expect(option("Jacket · Unbleached cotton")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await pick("Skirt · Chima");
  await pick("Save look");
  await page.reload();
  await enterVillage(page);
  await pick("Wardrobe");
  await expect(option("Skirt · Deep indigo cotton")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect(await canvas.screenshot()).toEqual(everyday);
  await pick("Skirt · Custom");
  await pick("Jacket · Custom");
  await expect(option("Skirt · Plum")).toHaveAttribute("aria-pressed", "true");
  expect(await canvas.screenshot()).toEqual(original);
});
