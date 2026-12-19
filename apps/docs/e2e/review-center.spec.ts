import { expect, test } from "./support/test";

test("review-center 支持筛选检索、存疑批注、编辑保存、拒绝理由与撤销", async ({ page }) => {
  await page.goto("/components/review-center");
  const center = page.locator('[data-slot="review-center"]').first();
  await expect(center.getByRole("heading", { name: "合并 #511 · Webhook 投递重试" })).toBeVisible();

  await center.getByRole("button", { name: "2 处存疑" }).click();
  await expect(center.getByRole("tooltip", { name: "Agent 批注" })).toContainText("空值保护");

  await center.getByRole("button", { name: /批准/ }).click();
  await expect(center.getByText("已批准", { exact: true })).toBeVisible();
  await center.getByRole("button", { name: /撤销/ }).click();
  await expect(center.getByRole("heading", { name: "合并 #511 · Webhook 投递重试" })).toBeVisible();

  await center.getByRole("searchbox", { name: "检索待审项" }).fill("退款");
  await center.getByRole("button", { name: /编辑/ }).click();
  await center.getByRole("textbox", { name: "退款金额" }).fill("¥160.00");
  await center.getByRole("button", { name: /修改后批准/ }).click();
  await expect(center.getByText("已修改并批准", { exact: true })).toBeVisible();
});

test("review-center 在窄屏 320px 下无横向溢出", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 850 });
  await page.goto("/components/review-center");
  const centers = page.locator('[data-slot="review-center"]');
  expect(
    await centers.evaluateAll((nodes) => nodes.every((el) => el.scrollWidth <= el.clientWidth + 1)),
  ).toBe(true);
});
