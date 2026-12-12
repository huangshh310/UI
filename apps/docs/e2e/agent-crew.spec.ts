import { expect, test } from "./support/test";

test("团队指令保留状态，Esc 分两步关闭并恢复焦点", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1361, height: 960 });
  await page.goto("/components/agent-crew");
  const crew = page.locator("#basic [data-slot=agent-crew]");
  const dev = crew.getByRole("treeitem", { name: /^研发/ });
  await dev.focus();
  await page.keyboard.press("Enter");
  const panel = page.getByRole("dialog", { name: "研发" });
  await panel.getByRole("button", { name: "暂停" }).click();
  await expect(dev).toHaveAccessibleName(/已暂停/);
  await panel.getByRole("button", { name: "继续" }).click();
  await panel.getByRole("button", { name: "发消息" }).click();
  await panel.getByRole("textbox").fill("先验证边界条件");
  await page.keyboard.press("Enter");
  await expect(dev).toContainText("先验证边界条件");
  await panel.getByRole("button", { name: "发消息" }).click();
  await page.keyboard.press("Escape");
  await expect(panel.getByRole("textbox")).toHaveCount(0);
  await expect(panel).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dev).toBeFocused();
});

test("窄屏团队切换项目后可以审批和重试", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto("/components/agent-crew");
  const crew = page.locator("#basic [data-slot=agent-crew]");
  const rows = await crew
    .getByRole("treeitem")
    .evaluateAll((items) => items.map((item) => item.getBoundingClientRect().toJSON()));
  for (const [i, row] of rows.entries()) if (i) expect(row.top).toBeGreaterThan(rows[i - 1].bottom);
  await crew.getByRole("combobox").click();
  await page.getByRole("option", { name: /迁移订单数据/ }).click();
  const approval = crew.getByRole("treeitem", { name: /^数据导入/ });
  await approval.click();
  await page.getByRole("button", { name: "批准", exact: true }).click();
  await expect(approval).toContainText("已批准");
  await page.keyboard.press("Escape");
  const retry = crew.getByRole("treeitem", { name: /^账单校验/ });
  await retry.click();
  await page.getByRole("button", { name: "重试", exact: true }).click();
  await expect(retry).toContainText("正在重新读取账单");
  expect(await crew.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
});
