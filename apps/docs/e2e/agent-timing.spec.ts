import { test, expect } from "./support/test";
const path = "/components/agent-timing";
test("智能体时序：暂停保留进度，重播从首个交接开始", async ({ page }) => {
  await page.goto(path + "#basic");
  const panel = page.locator("#basic [data-slot=agent-timing]");
  const demo = page.locator("#basic");
  await expect(panel.getByRole("button", { name: /规划修复/ })).toBeVisible();
  await demo.getByRole("button", { name: "暂停回放" }).click();
  await expect(demo.getByRole("button", { name: "继续回放" })).toBeVisible();
  await panel.getByRole("button", { name: /规划修复/ }).click();
  await expect(panel.getByRole("tooltip")).toContainText("规划修复");
  await page.keyboard.press("Escape");
  await expect(panel.getByRole("tooltip")).toHaveCount(0);
  await demo.getByRole("button", { name: "重新播放" }).click();
  await expect(panel.getByRole("button", { name: /修复购物车总价错误/ })).toBeVisible();
  await expect(panel.getByRole("button", { name: /edit_file/ })).toHaveCount(0);
});
test("智能体时序：窄屏键盘浏览，卡片不越界，减少动态效果时直接展示完整运行", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(path + "#basic");
  const panel = page.locator("#basic [data-slot=agent-timing]");
  await expect(panel.getByRole("button", { name: /update_changelog/ })).toBeVisible();
  await expect(panel.locator("[data-slot=timing-name]").first()).toBeHidden();
  await panel.getByRole("button", { name: /修复购物车总价错误/ }).focus();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("End");
  const tip = panel.getByRole("tooltip");
  await expect(tip).toContainText("补充更新日志");
  await page.keyboard.press("ArrowLeft");
  await expect(tip).toContainText("open_pull_request");
  const box = await panel.boundingBox(),
    card = await tip.boundingBox();
  expect(card!.x).toBeGreaterThanOrEqual(box!.x);
  expect(card!.x + card!.width).toBeLessThanOrEqual(box!.x + box!.width);
  expect(await panel.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  expect(await panel.evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0);
});
