import { expect, test } from "./support/test";

test("延迟范围：指向断柱查看实际读数，移出后恢复刻度，键盘可进入详情表", async ({ page }) => {
  await page.goto("/components/latency-range#basic");
  const block = page.locator("#basic [data-slot=latency-range]");
  const chart = block.getByRole("slider", { name: /客服智能体延迟/ });
  const plot = block.locator("[data-slot=latency-plot]");
  await expect(plot.locator("[data-slot=latency-break]")).toHaveCount(1);
  const peakX = await plot.evaluate(
    (el) => (el as HTMLElement).offsetLeft + (el.clientWidth * 12.5) / 16,
  );
  await chart.hover({ position: { x: peakX, y: 30 } });
  const tooltip = block.getByRole("tooltip");
  await expect(chart).toHaveAttribute("aria-valuetext", "15:00");
  await expect(tooltip).toContainText("15:00");
  await expect(tooltip).toContainText("724 次");
  await expect(tooltip).toContainText("4.3s");
  await expect(chart).toHaveAccessibleDescription(/超过目标/);
  await block.getByRole("heading").hover();
  await expect(tooltip).toBeHidden();
  await expect(block.getByText("18", { exact: true })).toBeVisible();
  await chart.press("Home");
  await expect(tooltip).toContainText("03:00");
  await page.keyboard.press("ArrowRight");
  await expect(tooltip).toContainText("04:00");
  await page.keyboard.press("Escape");
  await expect(tooltip).toBeHidden();
  await page.keyboard.press("Tab");
  await expect(block.getByRole("button", { name: "打开" })).toBeFocused();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "每小时响应延迟" });
  await expect(dialog.getByRole("row", { name: /15:00/ })).toContainText("4300");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});

test.describe("延迟范围窄屏触控", () => {
  test.use({ viewport: { width: 360, height: 850 }, hasTouch: true, reducedMotion: "reduce" });

  test("减少动画时逐小时更新自定义读数，触摸可查看最新时段", async ({ page }) => {
    await page.goto("/components/latency-range#custom-format");
    const block = page.locator("#custom-format [data-slot=latency-range]");
    await expect(block.getByText("240 毫秒 – 460 毫秒")).toBeVisible();
    const next = block.getByRole("button", { name: "下一小时" });
    await next.tap();
    await next.tap();
    await expect(block.getByText("510 毫秒 – 1200 毫秒")).toBeVisible();
    await expect(block.getByText("超过目标")).toBeVisible();
    const chart = block.getByRole("slider");
    const width = await chart.evaluate((el) => el.clientWidth);
    await chart.tap({ position: { x: width - 3, y: 30 } });
    await expect(block.getByRole("tooltip")).toContainText("19:00");
    await expect(block.getByRole("tooltip")).toContainText("1200 毫秒");
    expect(await block.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
    expect(await block.evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0);
  });
});
