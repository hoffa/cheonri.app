import { test, expect } from "@playwright/test";

test("jar history appears in passing without capturing movement or pausing time", async ({
  page,
}) => {
  await page.goto("/?playground");
  const note = page.locator("#history-note");
  await expect(
    page.getByRole("button", { name: "Talk · Mother" }),
  ).toBeVisible();
  await expect(note).toBeHidden();
  await page.locator("summary").click();
  await page.getByRole("button", { name: "Jangdokdae" }).click();
  await expect(note).not.toContainText("Draft");
  await expect(note.getByRole("link")).toHaveAttribute(
    "href",
    "https://encykorea.aks.ac.kr/Article/E0048394",
  );
  const book = note.locator('svg[aria-hidden="true"]');
  await expect(book).toBeInViewport({ ratio: 1 });
  await expect(note.getByText(/soybean paste/)).toBeInViewport({ ratio: 1 });
  await expect(note).toHaveCSS("pointer-events", "none");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  const clock = page.locator("#village-time");
  const time = await clock.innerText();
  await expect.poll(() => clock.innerText()).not.toEqual(time);
  await page.locator("#language").selectOption("ko");
  await expect(note.getByText(/된장과 간장/)).toBeInViewport({ ratio: 1 });
  await expect(book).toBeInViewport({ ratio: 1 });
  await page.locator("#language").blur();
  await page.keyboard.down("s");
  await expect(note).toBeHidden();
  await page.keyboard.up("s");
  await page.locator("summary").click();
  await page.getByRole("button", { name: "Wooden mortar" }).click();
  await expect(note).toContainText("절굿공이");
  await expect(note.getByRole("link")).toHaveAttribute(
    "href",
    "https://encykorea.aks.ac.kr/Article/E0049788",
  );
});
