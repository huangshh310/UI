import { expect, test } from "./support/test";

test("连续回退保留被中断的尝试，长列表只在卡片内滚动", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/components/agent-checkpoints");
  const card = page.locator("#basic [data-slot=agent-checkpoints]");
  const first = card.getByRole("button", { name: /读取需求/ });
  await first.hover();
  await first.getByText("回退").click();
  await expect(card.locator("[aria-current=step]")).toContainText("重新生成");
  await first.focus();
  await page.keyboard.press("Enter");
  await expect(card.getByText("已停止")).toBeVisible();
  for (let i = 0; i < 6; i++) await page.keyboard.press("Enter");
  const scroll = card.locator("[data-slot=checkpoint-scroll]");
  await expect.poll(() => scroll.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
  expect(await card.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  await page.keyboard.press("End");
  await expect(card.locator("[aria-current=step]")).toBeFocused();
});
