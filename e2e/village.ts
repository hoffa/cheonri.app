import type { Page } from "@playwright/test";
export async function enterVillage(page: Page) {
  const resume = page.locator("#continue");
  if (await resume.isEnabled()) {
    await resume.click();
  } else {
    await page.locator("#new-game").click();
    await page.locator("#skip").click();
  }

  await page.locator("#village-time").waitFor();
}
