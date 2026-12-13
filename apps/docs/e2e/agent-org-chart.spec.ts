import { expect, test } from "./support/test";

test("组织架构图展示汇报链与升级审批，并在窄屏切换为缩进列表", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto("/components/agent-org-chart");

  const panel = page.locator("#basic [data-slot=agent-org-chart]");
  await expect(panel.getByText("运营与研发团队")).toBeVisible();
  await expect(panel.getByText("1 项待确认")).toBeVisible();

  await panel.getByRole("treeitem", { name: /代码评审/ }).click();
  const dialog = panel.getByRole("dialog");
  await expect(dialog).toContainText("沈玛");
  await expect(dialog).toContainText("2 个子智能体");
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);

  await panel.getByRole("treeitem", { name: /周诺/ }).click();
  await expect(dialog).toContainText("退还 ¥4,600");
  await dialog.getByRole("button", { name: "批准" }).click();
  await expect(panel.getByText("1 项待确认")).toHaveCount(0);
  await expect(page.locator("#basic [data-org-log]")).toContainText("已批准升级请求");

  await page.setViewportSize({ width: 375, height: 850 });
  await expect(panel.getByRole("treeitem", { name: /林娜/ })).toBeVisible();
  await expect
    .poll(() => panel.evaluate((el) => el.scrollWidth - el.clientWidth))
    .toBeLessThanOrEqual(1);
});
