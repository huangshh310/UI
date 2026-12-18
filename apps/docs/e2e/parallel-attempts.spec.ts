import { expect, test } from "@playwright/test";

test("Parallel Attempts：最优方案高亮、手动切换采用与重放竞速", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/components/parallel-attempts");

  const card = page.locator('[data-slot="parallel-attempts"]').first();
  await expect(card).toBeVisible();
  await expect(card).toContainText("Best of 3");
  await expect(card).toContainText("$0.76");
  await expect(card).toContainText("最优");

  const gptBtn = card.getByRole("radio", { name: /GPT-5\.5/ });
  const opusBtn = card.getByRole("radio", { name: /Claude Opus 5\.5/ });
  await expect(gptBtn).toHaveAttribute("aria-checked", "true");

  await opusBtn.click({ force: true });
  await expect(opusBtn).toHaveAttribute("aria-checked", "true");
  await expect(gptBtn).toHaveAttribute("aria-checked", "false");

  await page.getByRole("button", { name: "重放并行竞速" }).first().click();
  await expect(
    card.locator('[data-slot="parallel-attempts-row"][data-status="running"]').first(),
  ).toBeVisible();
});

test("Parallel Attempts：Classic 托盘风格与 360px 窄屏响应换行无横向溢出", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 840 });
  await page.goto("/components/parallel-attempts");

  const classic = page.locator('[data-slot="parallel-attempts"][data-surface="classic"]').first();
  await expect(classic).toBeVisible();
  expect(await classic.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
});
