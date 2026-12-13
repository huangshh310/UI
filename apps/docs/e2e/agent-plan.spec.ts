import { expect, test } from "./support/test";

test("智能体计划支持草稿编辑、运行、失败重试与窄屏适配", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto("/components/agent-plan");

  const panel = page.locator("#basic [data-slot=agent-plan]");
  await expect(panel).toBeVisible();
  await expect(panel.getByText("准备 Q3 董事会汇报")).toBeVisible();

  const addInput = panel.getByPlaceholder("添加步骤");
  await addInput.fill("归档会议纪要");
  await addInput.press("Enter");
  await expect(panel.getByText("归档会议纪要", { exact: true })).toBeVisible();

  const firstItem = panel.getByRole("listitem").first();
  await firstItem.focus();
  await page.keyboard.press("Alt+ArrowDown");
  await expect(panel.getByRole("listitem").nth(1)).toContainText("拉取 Q3 营收与 ARR");

  await panel.getByRole("button", { name: /运行计划/ }).click();
  const retryBtn = panel.getByRole("button", { name: /从此处重试/ });
  await expect(retryBtn).toBeVisible({ timeout: 5000 });
  await retryBtn.click();

  await expect(panel.getByText(/已完成 · 共 6 步/)).toBeVisible({ timeout: 5000 });
  await expect(panel.getByRole("button", { name: /重新运行/ })).toBeVisible();

  await page.setViewportSize({ width: 375, height: 850 });
  await expect
    .poll(async () => panel.evaluate((el) => el.scrollWidth - el.clientWidth))
    .toBeLessThanOrEqual(1);
});
