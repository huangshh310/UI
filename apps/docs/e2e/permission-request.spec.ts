import { expect, test } from "@playwright/test";

test("Permission Request：展开预览、切换限时授权折叠倒计时并撤销", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/components/permission-request");

  const firstCard = page.locator('[data-slot="permission-request"]').first();
  await expect(firstCard).toBeVisible();
  await expect(firstCard).toContainText("有风险");
  await expect(firstCard).toContainText("src/checkout/cart.ts");

  await firstCard.getByRole("button", { name: /允许 1 小时/ }).click();
  await expect(firstCard.getByRole("status")).toContainText("已允许 1 小时");
  await expect(firstCard.locator('[data-slot="permission-request-drain"]')).toBeVisible();

  await firstCard.getByRole("button", { name: "撤销" }).click();
  await expect(firstCard.getByRole("dialog")).toBeVisible();

  const secondCard = page.locator('[data-slot="permission-request"]').nth(1);
  await secondCard.getByRole("button", { name: "展开其余 2 项" }).click();
  await expect(secondCard).toContainText("sun.tao@acme.io");
  await secondCard.getByRole("button", { name: /拒绝/ }).click();
  await expect(secondCard.getByRole("status")).toContainText("已拒绝");
});

test("Permission Request：Classic 破坏性防护与 360px 窄屏无横向溢出", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 840 });
  await page.goto("/components/permission-request");

  const classic = page.locator('[data-slot="permission-request"][data-surface="classic"]').first();
  await expect(classic).toBeVisible();
  await expect(classic).toContainText("破坏性");
  await expect(classic.getByRole("radio", { name: "始终允许" })).toHaveCount(0);
  expect(await classic.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
});
