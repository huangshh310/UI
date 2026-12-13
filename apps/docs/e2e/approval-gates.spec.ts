import { expect, test } from "./support/test";

test("审批门：批准后下一张卡片升起，焦点与播报跟随", async ({ page }) => {
  await page.goto("/components/approval-gates#basic");
  const block = page.locator("#basic [data-slot=approval-gates]");
  await expect(block.getByRole("heading", { name: "给 1,284 位试用用户发邮件" })).toBeVisible();
  await expect(block.getByText("1/4")).toBeVisible();
  await block.getByRole("button", { name: "批准", exact: true }).click();
  await expect(block.getByRole("heading", { name: "修改 pricing.ts 中的价格" })).toBeVisible();
  await expect(block.getByRole("button", { name: "批准", exact: true })).toBeFocused();
  await expect(block.getByText("2/4")).toBeVisible();
  await expect(block.locator("output")).toContainText("剩余 2 个请求");
});
test("审批门：修改后批准进入已决定列表，展开可见增删行", async ({ page }) => {
  await page.goto("/components/approval-gates#basic");
  const block = page.locator("#basic [data-slot=approval-gates]");
  await block.getByRole("button", { name: "编辑", exact: true }).click();
  await block
    .getByRole("textbox", { name: "修改内容" })
    .fill("Subject: 新套餐（仅年度）\n仅年度套餐调整价格。");
  await block.getByRole("button", { name: "保存并批准" }).click();
  await expect(block.getByRole("button", { name: /给 1,284 位试用用户发邮件/ })).toContainText(
    "已修改后批准",
  );
  await block.getByRole("button", { name: "批准", exact: true }).click();
  const diff = block.getByRole("button", { name: /修改 pricing.ts 中的价格/ });
  await diff.click();
  await expect(diff).toHaveAttribute("aria-expanded", "true");
  await expect(block.locator(".sr-only", { hasText: "Added:" }).first()).toBeAttached();
});
test("审批门：窄屏无横向溢出，已决定行隐藏智能体名称", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 900 });
  await page.goto("/components/approval-gates#basic");
  const block = page.locator("#basic [data-slot=approval-gates]");
  await expect(block.getByText("运行数据库迁移")).toBeVisible();
  expect(await block.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  await expect(block.getByText("Coder", { exact: true }).last()).toBeHidden();
});
