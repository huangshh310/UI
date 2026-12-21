import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "./support/test";

test.describe("VoiceRecorder 页面 VoiceNote 交互、无障碍与响应式", () => {
  for (const theme of ["light", "dark"] as const) {
    test(`在 ${theme} 主题下无 axe 违规且桌面无横向溢出`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.goto("/components/voice-recorder");
      await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
      await expect(page.locator('[data-slot="voice-note"]').first()).toBeVisible();

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(1);

      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(
        violations.map(
          ({ id, help, nodes }) =>
            `${id}: ${help}; ${nodes.map((n) => `${n.html} -> ${n.failureSummary}`).join(" | ")}`,
        ),
      ).toEqual([]);
    });
  }

  test("支持播放暂停、倍速循环、波形键盘跳转同步点亮逐字稿、折叠展开及 320px 窄屏无横向溢出", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/components/voice-recorder#voice-note");

    const card = page.locator("#voice-note [data-slot='voice-note']").first();
    await expect(card).toBeVisible();
    await expect(card).toContainText("/ 0:17");
    const tsBox = await card.locator('[data-slot="voice-note-timestamp"]').boundingBox();
    expect(tsBox && tsBox.height).toBeLessThanOrEqual(24);

    await card.getByRole("button", { name: "播放" }).click();
    await expect(card.getByRole("button", { name: "暂停" })).toBeVisible();
    await card.getByRole("button", { name: "暂停" }).click();
    await expect(card.getByRole("button", { name: "播放" })).toBeVisible();

    await card.getByRole("button", { name: "倍速 1×" }).click();
    await expect(card.getByRole("button", { name: "倍速 1.5×" })).toBeVisible();
    await card.getByRole("button", { name: "倍速 1.5×" }).click();
    await expect(card.getByRole("button", { name: "倍速 2×" })).toBeVisible();

    const slider = card.getByRole("slider", { name: "播放进度" });
    await slider.focus();
    await slider.press("Home");
    await slider.press("ArrowRight");
    await slider.press("ArrowRight");
    await expect(slider).toHaveAttribute("aria-valuenow", "4");
    const spokenCount = await card.locator('[data-spoken="true"]').count();
    expect(spokenCount).toBeGreaterThan(3);

    const toggle = card.getByRole("button", { name: "逐字稿" });
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");

    await page.setViewportSize({ width: 320, height: 840 });
    const overflow = await card.evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(overflow).toBeLessThanOrEqual(2);
  });
});
