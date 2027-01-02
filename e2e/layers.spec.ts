import { test, expect } from "@playwright/test";
import { enterVillage } from "./village";

test("layer a winter coat, wrap, shoes and silver hair, then uncover the jacket", async ({
  page,
  hasTouch,
}) => {
  await page.goto("/");
  await enterVillage(page);
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });

  async function choose(name: string) {
    const item = button(name);
    if (hasTouch) {
      await item.tap();
    } else {
      await item.click();
    }
  }

  await choose("Wardrobe");
  await choose("Layers");
  const preview = page.locator("#portrait canvas");
  const start = await preview.screenshot();
  await choose("Padded pine");
  const coat = await preview.screenshot();
  expect(coat).not.toEqual(start);
  await choose("Neck wrap");
  await choose("Cream wrap");
  expect(await preview.screenshot()).not.toEqual(coat);
  await choose("Shoes");
  await choose("Straw · Jipsin");
  await choose("Character");
  await choose("Braid");
  const black = await preview.screenshot();
  await choose("Silver");
  await expect(button("Braid")).toHaveAttribute("aria-pressed", "true");
  expect(await preview.screenshot()).not.toEqual(black);
  await choose("Hair ornaments");
  await choose("Daenggi");
  await choose("Hair");
  await choose("Shaved");
  await choose("Balding");
  await expect(button("Silver")).toHaveAttribute("aria-pressed", "true");
  await choose("Save look");
  await page.reload();
  await enterVillage(page);
  await choose("Wardrobe");
  await choose("Character");
  await expect(button("Silver")).toHaveAttribute("aria-pressed", "true");
  await expect(button("Balding")).toHaveAttribute("aria-pressed", "true");
  await choose("Layers");
  await expect(button("Padded pine")).toHaveAttribute("aria-pressed", "true");
  await choose("No coat");
  await choose("Neck wrap");
  await expect(button("Cream wrap")).toHaveAttribute("aria-pressed", "true");
  await choose("Shoes");
  await expect(button("Straw · Jipsin")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await choose("Items");
  await choose("Headcloth");
  await choose("Cancel");
});
