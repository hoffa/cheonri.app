import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "reduce" });
test("take Dalsu’s free catch home for supper across a reload", async ({
  page,
  hasTouch,
}) => {
  const hit = async (name: string) => {
    const button = page.getByRole("button", { name, exact: true });
    if (hasTouch) {
      await button.tap();
    } else {
      await button.click();
    }
  };

  await page.goto("/?playground");
  await page.locator("summary").click();
  await hit("Dalsu 6h");
  await hit("Talk · Dalsu");
  await expect(
    page.getByRole("button", { name: "Buy Crucian carp · 1 coin" }),
  ).toBeDisabled();
  await hit("Help untangle the net");
  await hit("Take it home");
  await hit("See you later");
  await page.reload();
  await expect(page.locator("#journey")).toContainText("Crucian carp");
  await page.locator("summary").click();
  await hit("Mother 6h");
  await hit("Talk · Mother");
  await hit("Give Mother the crucian carp");
  await hit("Keep talking");
  await hit("Gather for supper at home");
  await expect(page.locator("#line")).toContainText("The fish is ready");
});

test("buy from the Korean pond menu and release the little carp", async ({
  page,
}) => {
  await page.goto("/?playground");
  const hit = async (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await page.locator("summary").click();
  await hit("Market day");
  await hit("Talk · Bori");
  await hit("Sell for 5 coins");
  await hit("See you later");
  await page.locator("#language").selectOption("ko");
  await page.locator("summary").click();
  await hit("Dalsu 6h");
  await hit("대화 · 달수");
  await hit("메기 사기 · 4문");
  await hit("더 이야기하기");
  await expect(page.locator("#speaker")).toContainText("1문");
  await expect(
    page.getByRole("button", { name: "쏘가리 사기 · 5문" }),
  ).toBeDisabled();
  await hit("그물 풀어 드리기");
  await hit("물에 놓아주기");
  await hit("다녀올게요");
  await page.reload();
  await expect(page.locator("#journey")).toContainText("메기");
  await page.locator("summary").click();
  await hit("Dalsu 6h");
  await hit("대화 · 달수");
  await expect(page.locator("#line")).toContainText("금빛");
});
