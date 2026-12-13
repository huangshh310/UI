import { expect, test } from "./support/test";

test("智能体地铁图支持线路聚焦、站点审批与窄屏自适应缩放", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto("/components/agent-metro-map");
  const panel = page.locator("#basic [data-slot=agent-metro-map]");
  await expect(panel.getByRole("heading", { name: "Ship v2.4" })).toBeVisible();

  const coder = panel.getByRole("button", { name: /^Coder/ });
  await coder.click();
  const lineDialog = panel.getByRole("dialog", { name: "Coder 线路详情" });
  await expect(lineDialog).toContainText("GPT-5.5 Codex");
  await expect(lineDialog).toContainText("Write fix");
  await page.keyboard.press("Escape");
  await expect(panel.getByRole("dialog")).toHaveCount(0);
  await expect(coder).toBeFocused();

  const signoff = panel.getByRole("button", { name: /^Sign-off.*待审批/ });
  await signoff.click();
  const approve = panel.getByRole("button", { name: "批准" });
  await expect(approve).toBeFocused();
  await approve.click();
  await expect(page.locator("#basic [data-metro-log]")).toContainText("已批准 Sign-off");

  await page.setViewportSize({ width: 375, height: 860 });
  expect(await panel.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
});
