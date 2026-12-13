import { expect, test } from "./support/test";

test("智能体回顾联动图表，审批与重试保持卡片位置，已完成任务可以重做", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto("/components/agent-recap");
  const panel = page.locator("#basic [data-slot=agent-recap]");
  const button = (name: RegExp) => panel.getByRole("button", { name });
  const lanes = panel.locator("[data-slot=recap-lane]");
  const cards = panel.getByRole("listitem");
  const positions = () =>
    cards.evaluateAll((nodes) =>
      nodes.map((node) => {
        const { left, top } = node.getBoundingClientRect();
        return [left + window.scrollX, top + window.scrollY];
      }),
    );
  const hint = panel.locator("[data-slot=recap-hint]");
  await expect(cards).toHaveCount(6);
  await expect
    .poll(() =>
      lanes.evaluateAll((nodes) => new Set(nodes.map((el) => el.getBoundingClientRect().y)).size),
    )
    .toBe(1);
  await panel.evaluate((element) =>
    Promise.all(element.getAnimations({ subtree: true }).map((animation) => animation.finished)),
  );
  const before = await positions();
  await button(/^重试/).hover();
  await expect(hint).toContainText("同步联系人");
  await button(/^查看：向远山/).click();
  await expect(page.getByRole("dialog")).toContainText("重复扣款");
  await page.keyboard.press("Escape");
  await button(/^批准/).click();
  await expect(button(/^撤销：向远山/)).toBeFocused();
  await expect(hint).toContainText("02:14");
  await expect(panel.getByRole("heading", { name: "待处理 1" })).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(button(/^批准/)).toBeFocused();
  await button(/^重试/).click();
  await expect(panel.getByText("已修复", { exact: true })).toBeVisible();
  await button(/^撤销：回复/).click();
  await button(/^重做：回复/).click();
  await expect(button(/^撤销：回复/)).toBeFocused();
  expect(await positions()).toEqual(before);
});

test("智能体回顾在窄屏堆叠，减少动态效果时跳过回放", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/components/agent-recap");
  const panel = page.locator("#basic [data-slot=agent-recap]");
  const lanes = await panel
    .locator("[data-slot=recap-lane]")
    .evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().toJSON()));
  expect(lanes[1].top).toBeGreaterThan(lanes[0].bottom);
  expect(lanes[2].top).toBeGreaterThan(lanes[1].bottom);
  await expect(panel.getByRole("button", { name: /^批准/ })).toBeVisible();
  expect(await panel.evaluate((node) => node.getAnimations({ subtree: true }).length)).toBe(0);
  expect(await panel.evaluate((node) => node.scrollWidth - node.clientWidth)).toBeLessThanOrEqual(
    1,
  );
});
