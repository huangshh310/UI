import { expect, test } from "./support/test";

test("feedback-memory 反馈汇入规则，窄屏规则置顶，支持键盘复核", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto("/components/feedback-memory");
  const panel = page.getByRole("region", { name: "Feedback memory" }).first();
  const notes = panel.getByRole("list", { name: "Your feedback" });
  const rules = panel.getByRole("list", { name: "What Writer learned" });
  const links = panel.locator('svg[data-slot="feedback-memory-links"]');
  await expect(links).toBeVisible();
  await expect(links.locator("path")).toHaveCount(5);
  await panel.getByRole("button", { name: "Keep" }).press("Enter");
  await expect(rules.getByText("Not used yet")).toBeVisible();
  await page.setViewportSize({ width: 375, height: 900 });
  await page.getByRole("button", { name: "重新演示" }).first().click();
  await expect(links).toBeHidden();
  expect(await rules.evaluate((e) => e.getBoundingClientRect().bottom)).toBeLessThan(
    await notes.evaluate((e) => e.getBoundingClientRect().top),
  );
  await panel.getByRole("button", { name: "Forget" }).press("Space");
  await expect(rules.getByText("Keep replies under 120 words")).toHaveCount(0);
  await expect(notes.getByText(/not kept/)).toHaveCount(2);
  expect(await panel.evaluate((e) => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(1);
});
