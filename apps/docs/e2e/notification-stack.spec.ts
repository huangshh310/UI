import { expect, test } from "./support/test";

test("notification-stack 查看维护状态留在示例内，重新堆叠后清除详情", async ({ page }) => {
  await page.goto("/components/notification-stack");
  const url = page.url();
  const stack = page.locator('[data-slot="notification-stack"]').first();
  const details = page.getByText("维护状态：已计划（示例）", { exact: true }).first();
  await stack.getByRole("button", { name: "关闭通知：深色模式上线" }).click();
  await stack.getByRole("button", { name: "查看状态" }).click();
  await expect(page).toHaveURL(url);
  await expect(details).toBeVisible();
  await expect(stack.getByRole("status")).toContainText("每周摘要已就绪");
  await stack.getByRole("button", { name: "关闭通知：每周摘要已就绪" }).click();
  await page.getByRole("button", { name: "重新堆叠" }).first().click();
  await expect(details).toBeHidden();
  await stack.getByRole("button", { name: "试一下" }).click();
  await stack.getByRole("button", { name: "关闭通知：计划内维护" }).click();
  await expect(details).toBeHidden();
});
