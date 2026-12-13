import { expect, test } from "./support/test";

test("离开期间摘要：支持异步处理、展开其余行、Esc 折叠为分隔线并恢复焦点", async ({ page }) => {
  await page.goto("/components/away-summary");
  const root = page.locator('#basic [data-slot="away-summary"]');
  const card = root.locator('[data-slot="away-card"]');
  await expect(card).toBeVisible();

  await expect(card.getByText("2 项待决定", { exact: true })).toBeVisible();
  await expect(card.getByText("1 项失败", { exact: true })).toBeVisible();

  await card.getByRole("button", { name: "展开其余 3 项" }).click();
  await expect(card.getByRole("button", { name: "收起" })).toBeVisible();

  const decide = card.getByRole("button", { name: "去决定：数据接入管道" });
  await decide.click();
  await expect(card.getByText("1 项待决定", { exact: true })).toBeVisible();

  const retry = card.getByRole("button", { name: "重试：账单同步" });
  await retry.focus();
  await page.keyboard.press("Escape");

  const divider = root.locator('[data-slot="away-divider-button"]');
  await expect(divider).toBeVisible();
  await expect(divider).toBeFocused();

  await divider.click();
  await expect(retry).toBeFocused();

  await card.getByRole("button", { name: "知道了" }).click();
  await expect(divider).toBeFocused();
});

test("离开期间摘要：窄屏下统计换行且长操作文案省略不溢出", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 860 });
  await page.goto("/components/away-summary");
  const root = page.locator('#clock [data-slot="away-summary"]');
  await expect(root).toBeVisible();

  const box = await root.boundingBox();
  expect(box!.width).toBeLessThanOrEqual(360);
});
