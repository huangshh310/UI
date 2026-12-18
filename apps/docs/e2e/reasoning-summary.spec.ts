import { expect, test } from "@playwright/test";

test("Reasoning Summary：模型手风琴、来源/步骤切换与扩展导出", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/components/reasoning-summary");

  const card = page.locator('[data-slot="reasoning-summary"]').first();
  await expect(card).toBeVisible();
  await expect(card).toContainText("推理耗时");

  const modelBtn = card.getByRole("button", { name: /Claude Opus 5\.5/ });
  await modelBtn.click();
  await expect(modelBtn).toHaveAttribute("aria-expanded", "true");
  await expect(card).toContainText("负责长文档与历史 Issue 串联阅读");

  const srcBtn = card.getByRole("button", { name: /已检索 24 处来源/ });
  await srcBtn.click();
  await expect(srcBtn).toHaveAttribute("aria-expanded", "true");

  const stepsBtn = card.getByRole("button", { name: "展开推理步骤" });
  await stepsBtn.click();
  await expect(stepsBtn).toHaveAttribute("aria-expanded", "true");
  await expect(srcBtn).toHaveAttribute("aria-expanded", "false");

  const ext = page
    .locator('[data-slot="reasoning-summary"]')
    .filter({ hasText: "安全复核" })
    .first();
  await expect(ext).toBeVisible();
  await ext.getByRole("button", { name: "费用" }).click();
  await expect(ext).toContainText("$0.06");
  await ext.getByRole("button", { name: "复制推理摘要" }).click();
  await expect(ext.getByRole("button", { name: "已复制推理摘要" })).toBeVisible();
});

test("Reasoning Summary：360px 窄屏无横向溢出", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 840 });
  await page.goto("/components/reasoning-summary");

  const cards = page.locator('[data-slot="reasoning-summary"]');
  const count = await cards.count();
  expect(count).toBeGreaterThanOrEqual(3);
  for (let i = 0; i < count; i += 1) {
    expect(
      await cards.nth(i).evaluate((el) => el.scrollWidth - el.clientWidth),
    ).toBeLessThanOrEqual(1);
  }
});
