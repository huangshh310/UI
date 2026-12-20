import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "./support/test";

test.describe("ScheduleCalendar 展示页交互、无障碍与响应式", () => {
  for (const theme of ["light", "dark"] as const) {
    test(`在${theme}主题下无 axe 违规且桌面无横向溢出`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.goto("/components/schedule-calendar");
      await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
      await expect(page.locator('[data-slot="schedule-calendar"]').first()).toBeVisible();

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

  test("支持日/周/月/年四视图切换、日视图详情联动，且 320px 窄屏无横向溢出", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/components/schedule-calendar");

    const cleanCard = page.locator('[data-slot="schedule-calendar"][data-surface="clean"]').first();
    await expect(cleanCard).toContainText("2026 年 2 月 2 – 8 日");

    await cleanCard.getByRole("button", { name: "日", exact: true }).click();
    await expect(cleanCard).toContainText("2026 年 2 月 4 日 周三");
    await cleanCard.getByRole("button", { name: "路线图评审" }).click();
    await expect(cleanCard.getByRole("link", { name: "加入 Zoom" }).first()).toBeVisible();

    await cleanCard.getByRole("button", { name: "月", exact: true }).click();
    await expect(cleanCard).toContainText("2026 年 2 月");
    await cleanCard.getByRole("button", { name: "年", exact: true }).click();
    await expect(cleanCard).toContainText("2026 年");

    await page.setViewportSize({ width: 320, height: 840 });
    const overflow = await cleanCard.evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(overflow).toBeLessThanOrEqual(2);
  });
});
