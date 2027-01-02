import { expect, test } from "@playwright/test";
import { enterVillage } from "./village";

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
  await expect(page.locator("#wardrobe select")).toHaveCount(0);
  await expect(option("Indigo · Saekdong")).toHaveText("");
  await expect(option("Jeogori")).toHaveAttribute("aria-pressed", "true");
  for (const id of ["#sections", "#racks", "#stock"]) {
    expect(
      await page
        .locator(id)
        .evaluate((node) => node.scrollWidth <= node.clientWidth),
    ).toBe(true);
  }

  const square = await page.locator("#stock button").evaluateAll((cards) =>
    cards.every((card) => {
      const rect = card.getBoundingClientRect();
      const icon = card.querySelector("i")?.getBoundingClientRect();

      return (
        icon !== undefined &&
        Math.abs(rect.width - rect.height) < 1 &&
        Math.abs(rect.x + rect.width / 2 - icon.x - icon.width / 2) < 1 &&
        Math.abs(rect.y + rect.height / 2 - icon.y - icon.height / 2) < 1
      );
    }),
  );
  expect(square).toBe(true);
  await expect(option("Custom")).toHaveCount(0);
  await pick("Indigo · Saekdong");
  await pick("Chima");
  await pick("Berry · Plum");
  const canvas = page.locator("#portrait canvas");
  const original = await canvas.screenshot();
  await pick("Jeogori");
  await pick("Unbleached cotton");
  await pick("Chima");
  await pick("Deep indigo cotton");
  const everyday = await canvas.screenshot();
  expect(everyday).not.toEqual(original);
  await pick("Baji");
  await pick("Ink");
  await pick("Jeogori");
  await expect(option("Unbleached cotton")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await pick("Chima");
  await pick("Deep indigo cotton");
  await pick("Save look");
  await page.reload();
  await enterVillage(page);
  await pick("Wardrobe");
  await pick("Chima");
  await expect(option("Deep indigo cotton")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect(await canvas.screenshot()).toEqual(everyday);
  await pick("Berry · Plum");
  await pick("Jeogori");
  await pick("Indigo · Saekdong");
  expect(await canvas.screenshot()).toEqual(original);
});
