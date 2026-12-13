import { expect, test } from "./support/test";
test("Agent Graph 键盘详情、实时脉冲与手机布局", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 930 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/components/agent-graph");
  const graph = page.locator("#basic [data-slot=agent-graph]");
  const lead = graph.getByRole("button", { name: /调度助手.*智能体/ });
  await expect(graph.locator("[data-graph-pulse]").first()).toBeAttached();
  await lead.press("Enter");
  const dialog = graph.getByRole("dialog");
  await expect(dialog.getByRole("button", { name: "关闭详情" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(lead).toBeFocused();
  await page.setViewportSize({ width: 375, height: 844 });
  await expect(graph.getByText("调度", { exact: true })).toBeVisible();
  await lead.click();
  await expect(dialog).toBeVisible();
  await expect
    .poll(() =>
      graph.evaluate((root) => {
        const rect = root.getBoundingClientRect();
        return Array.from(root.querySelectorAll("[data-graph-node],dialog")).every((n) => {
          const box = n.getBoundingClientRect();
          return box.left >= rect.left - 1 && box.right <= rect.right + 1;
        });
      }),
    )
    .toBe(true);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(graph.locator("[data-graph-pulse]")).toHaveCount(0);
});
