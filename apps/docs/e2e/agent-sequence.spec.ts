import { expect, test } from "./support/test";

const url = "/components/agent-sequence";
const selector = "#basic [data-slot=agent-sequence]";

test("智能体时序图追加消息时保留原有行位置，支持暂停和恢复", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto(url);
  const panel = page.locator(selector);
  await panel.scrollIntoViewIfNeeded();
  const first = panel.getByRole("button", { name: /你.*协调员.*修复结账/ });
  await expect(first).toBeVisible();
  const offset = () =>
    first.evaluate(
      (el) => el.getBoundingClientRect().top - el.closest("ol")!.getBoundingClientRect().top,
    );
  const top = await offset();
  await page.locator("#basic").getByRole("button", { name: "暂停播放" }).click();
  const count = await panel.getByRole("listitem").count();
  await page.locator("#basic").getByRole("button", { name: "继续播放" }).click();
  await panel.getByRole("listitem").nth(count).waitFor();
  expect(await offset()).toBe(top);
  await expect(panel.locator("[data-slot=sequence-frame]").first()).toHaveText("par");
});

test("智能体时序图显示失败耗时、参与者统计并归还焦点", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const panel = page.locator(selector);
  await expect(panel.getByRole("listitem")).toHaveCount(15);
  const error = panel.getByRole("button", { name: /构建失败/ });
  await error.click();
  const card = panel.getByRole("dialog");
  await expect(card).toContainText("18 秒");
  await expect(card).toContainText("cart.test.ts:14");
  await expect(error).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(card.getByRole("button", { name: "关闭" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(error).toBeFocused();
  await page.keyboard.press("End");
  await page.keyboard.press("Enter");
  await expect(card).toContainText("1 分 12 秒");
  await page.keyboard.press("Escape");
  await panel.getByRole("button", { name: "Vercel", exact: true }).click();
  await expect(card).toContainText("34 秒");
  await card.getByRole("button", { name: "关闭" }).click();
  await expect(card).toHaveCount(0);
  const approval = page.locator("#approval");
  await expect(approval.getByText("1:02:05").first()).toBeVisible();
  await approval.getByRole("button", { name: "确认发布", exact: true }).click();
  await expect(approval.getByRole("button", { name: /已安排发布/ })).toBeVisible();
});

test("智能体时序图窄屏限制浮层边界，滚出可见范围收起，减少动态效果时无动画", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 890 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const panel = page.locator(selector);
  await expect(panel.getByRole("listitem")).toHaveCount(15);
  await panel.getByRole("button", { name: "你", exact: true }).click();
  const card = panel.getByRole("dialog");
  await expect(card).toBeVisible();
  const box = await panel.boundingBox();
  const details = await card.boundingBox();
  expect(details!.x).toBeGreaterThanOrEqual(box!.x);
  expect(details!.x + details!.width).toBeLessThanOrEqual(box!.x + box!.width + 1);
  const scroll = panel.locator("[data-slot=sequence-scroll]");
  await scroll.hover();
  await page.mouse.wheel(800, 0);
  await expect(card).toHaveCount(0);
  expect(await panel.evaluate((node) => node.getAnimations({ subtree: true }).length)).toBe(0);
  expect(await panel.evaluate((node) => node.scrollWidth - node.clientWidth)).toBeLessThanOrEqual(
    1,
  );
});
