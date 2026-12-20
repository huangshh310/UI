import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "./support/test";

test.describe("CompactBreakdown 展示页交互、无障碍与响应式", () => {
  for (const theme of ["light", "dark"] as const) {
    test(`在${theme}主题下无 axe 违规且桌面无横向溢出`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.goto("/components/compact-breakdown");
      await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
      await expect(page.locator('[data-slot="compact-breakdown"]').first()).toBeVisible();

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(1);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map(({ id, help, nodes }) => `${id}: ${help}; ${nodes.length}`)).toEqual(
        [],
      );
    });
  }

  test("支持周期切换排名重算、悬停分项联动，且 320px 窄屏无横向溢出", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/components/compact-breakdown");

    const cleanCard = page.locator('[data-slot="compact-breakdown"][data-surface="clean"]').first();
    await expect(cleanCard).toContainText("最大占比：自然搜索");

    await cleanCard.getByRole("button", { name: "7天" }).click();
    await expect(cleanCard).toContainText("12.4%");
    await expect(cleanCard).toContainText("最大占比：直接访问");

    await cleanCard.getByRole("button", { name: /直接访问/ }).hover();
    await expect(cleanCard).toContainText("直接访问 · 33%");

    await page.setViewportSize({ width: 320, height: 840 });
    const overflow = await cleanCard.evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(overflow).toBeLessThanOrEqual(2);
  });
});
