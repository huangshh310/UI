import { test, expect } from "./support/test";

test("变更账簿展示级联撤销、不可撤销提示与窄屏图标按钮", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 940 });
  await page.goto("/components/agent-ledger");
  const panel = page.locator("#basic [data-slot=agent-ledger]");
  const list = panel.getByRole("list", { name: "变更账簿" });
  await expect(list.getByRole("listitem").first()).toContainText("发送通知邮件");
  const undoPrice = panel.getByRole("button", { name: /撤销：修改价格/ });
  await panel.getByRole("listitem").filter({ hasText: "修改价格" }).first().hover();
  await expect(undoPrice).toHaveAccessibleName(/还影响 2 项/);
  await undoPrice.hover();
  const dealsRow = list.getByRole("listitem").filter({ hasText: "更新 212 笔交易" });
  await expect(dealsRow).toHaveAttribute("data-pointed", "");
  await undoPrice.click();
  await expect(panel.getByText("不可撤销")).toHaveCount(2);
  await expect(panel.getByRole("button", { name: /重做：修改价格/ })).toBeVisible();
  await expect(page.locator("#basic [data-ledger-log]")).toContainText("撤销 price");
  await panel.getByRole("button", { name: /重做：修改价格/ }).click();
  await expect(panel.getByText("不可撤销")).toHaveCount(0);
  await expect(page.locator("#basic [data-ledger-log]")).toContainText("重做 price");

  await page.setViewportSize({ width: 375, height: 840 });
  await panel.getByRole("listitem").filter({ hasText: "修改价格" }).hover();
  await expect(undoPrice).toBeVisible();
  expect((await undoPrice.boundingBox())!.width).toBeLessThanOrEqual(30);
  expect(await panel.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
});
