import { expect, test } from "./support/test";

test("智能体冲突图谱支持展开冲突与成员详情、Escape 还原焦点及窄屏单侧布局", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto("/components/agent-overlap-map");

  const panel = page.locator("#basic [data-slot=agent-overlap-map]");
  await expect(panel).toBeVisible();
  await expect(panel.locator("svg path").first()).toBeVisible();
  await expect(panel.getByText(/Jonas.*已同步/)).toBeVisible();

  const conflictBtn = panel.getByRole("button", { name: /^配置冲突/ }).first();
  await conflictBtn.click();
  const dialog = panel.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText("Pro 席位上限提高到 50");

  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(conflictBtn).toBeFocused();

  const agentBtn = panel.getByRole("button", { name: /^Priya/ });
  await agentBtn.click();
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText("Priya Nair");
  await expect(dialog).toContainText("定价页与 Pro 套餐席位上限");
  await page.keyboard.press("Escape");

  await page.setViewportSize({ width: 375, height: 850 });
  await expect
    .poll(async () => panel.evaluate((el) => el.scrollWidth - el.clientWidth))
    .toBeLessThanOrEqual(1);
});
