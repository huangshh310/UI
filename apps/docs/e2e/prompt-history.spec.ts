import { expect, test } from "@playwright/test";

test("Prompt History：Git 轨道分支编辑、旧分支切回与扩展对比筛选", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/components/prompt-history");

  const card = page.locator('[data-slot="prompt-history"]').first();
  await expect(card).toBeVisible();
  await expect(card).toContainText("5 条提示");
  await expect(card).toContainText("2 个版本");

  const oldBranchPill = card.locator('[data-id="t2"] [data-slot="prompt-history-pill"]');
  await oldBranchPill.click();
  await expect(card.locator('[data-id="t3"]')).toHaveAttribute("aria-current", "step");

  const livePill = card.locator('[data-id="t2"] [data-slot="prompt-history-pill"]');
  await livePill.click();
  const editInput = card.getByLabel("编辑提示词");
  await editInput.fill("加入客户案例与上线倒计时");
  await editInput.press("Enter");
  await expect(card).toContainText("3 个版本");

  const extCard = page.locator('#extensions [data-slot="prompt-history"]');
  await extCard.getByRole("button", { name: "对比版本" }).click();
  await expect(extCard.getByRole("region", { name: "版本对比" })).toBeVisible();
  await extCard.getByRole("button", { name: "当前分支" }).click();
  await expect(extCard.locator('[data-id="w2"]')).toHaveCount(0);
});

test("Prompt History：Classic 托盘风格与 360px 窄屏无横向溢出", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 840 });
  await page.goto("/components/prompt-history");

  const classic = page.locator('[data-slot="prompt-history"][data-surface="classic"]').first();
  await expect(classic).toBeVisible();
  expect(await classic.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
});
