import { expect, test } from "@playwright/test";
import { enterVillage, browse } from "./village";

test("mix everyday garments, switch to baji and recover exact items after reload", async ({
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
  await expect(option("Custom")).toHaveCount(0);
  await pick("Indigo · Saekdong");
  await pick("Next category");
  await pick("Berry · Plum");
  const canvas = page.locator("#portrait canvas");
  const original = await canvas.screenshot();
  await pick("Previous category");
  await pick("Unbleached cotton");
  await browse(page, "Skirts");
  await pick("Deep indigo cotton");
  const everyday = await canvas.screenshot();
  expect(everyday).not.toEqual(original);
  await browse(page, "Pants");
  await pick("Ink");
  await browse(page, "Tops");
  await expect(option("Unbleached cotton")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await browse(page, "Skirts");
  await pick("Deep indigo cotton");
  await pick("Save look");
  await page.reload();
  await enterVillage(page);
  await pick("Wardrobe");
  await browse(page, "Skirts");
  await expect(option("Deep indigo cotton")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect(await canvas.screenshot()).toEqual(everyday);
  await pick("Berry · Plum");
  await browse(page, "Tops");
  await pick("Indigo · Saekdong");
  expect(await canvas.screenshot()).toEqual(original);
});
