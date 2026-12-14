import { expect, test } from "./support/test";

test("context-map 窄屏查看工具、压缩前后对照和切换智能体", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/components/context-map");
  const panel = page.locator('[data-slot="context-map"]').first();
  await expect(panel.getByText("空闲", { exact: true })).toBeVisible();
  await panel.getByRole("button", { name: /工具定义/ }).hover();
  await expect(page.getByRole("dialog").getByText("终端")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "立即压缩" }).first().click();
  await panel.getByRole("button", { name: "合并前" }).click();
  await expect(panel.getByRole("button", { name: /测试运行/ }).first()).toBeVisible();
  await panel.getByRole("button", { name: "合并后" }).click();
  await expect(panel.getByRole("button", { name: /早期对话摘要/ })).toBeVisible();
  await panel.getByRole("button", { name: /结账修复/ }).click();
  await page.getByRole("menuitemradio", { name: /代码检索/ }).click();
  await expect(panel.getByRole("progressbar")).toHaveAttribute("aria-valuemax", "500000");
  expect(await panel.evaluate((e) => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(1);
});
