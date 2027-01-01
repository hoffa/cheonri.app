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
  await choose("Cream wrap");
  expect(await preview.screenshot()).not.toEqual(coat);
  await choose("Straw · Jipsin");
  await choose("Character");
  await choose("Braid");
  await choose("Daenggi");
  await choose("Balding");
  await choose("Silver");
  await choose("Save look");
  await page.reload();
  await enterVillage(page);
  await choose("Wardrobe");
  await choose("Character");
  for (const id of ["Balding", "Silver"]) {
    await expect(button(id)).toHaveAttribute("aria-pressed", "true");
  }

  await choose("Layers");
  for (const id of ["Padded pine", "Cream wrap", "Straw · Jipsin"]) {
    await expect(button(id)).toHaveAttribute("aria-pressed", "true");
  }

  await choose("No coat");
  await expect(button("Cream wrap")).toHaveAttribute("aria-pressed", "true");
  await choose("Items");
  await choose("Headcloth");
  await choose("Cancel");
});
