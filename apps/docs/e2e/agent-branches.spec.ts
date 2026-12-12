import { expect, test } from "./support/test";

test("窄屏减弱动态时停在分叉处，手动播放并暂停后保持位置", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto("/components/agent-branches");
  const panel = page.locator("#basic [data-slot=agent-branches]");
  const clock = panel.locator("time");
  await expect(clock).toHaveText("0:20 / 1:04");
  const meters = panel.getByRole("meter");
  expect(
    await meters.evaluateAll(
      (nodes) => new Set(nodes.map((node) => node.getBoundingClientRect().left)).size,
    ),
  ).toBe(1);
  await panel.getByRole("button", { name: "播放" }).click();
  await expect(clock).not.toHaveText("0:20 / 1:04");
  await panel.getByRole("button", { name: "暂停" }).click();
  const paused = await clock.textContent();
  await page.keyboard.press("Tab");
  await expect(panel.getByRole("button", { name: /报告主笔/ })).toBeFocused();
  await expect(clock).toHaveText(paused!);
});
