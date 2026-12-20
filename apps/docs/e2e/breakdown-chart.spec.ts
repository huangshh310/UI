import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "./support/test";

test.describe("BreakdownChart 展示页交互、无障碍与响应式", () => {
  for (const theme of ["light", "dark"] as const) {
    test(`在${theme}主题下无 axe 违规且桌面无横向溢出`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme });
      await page.goto("/components/breakdown-chart");
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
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

  test("支持图例过滤重算、切换指标与维度，且 320px 窄屏无横向溢出", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/components/breakdown-chart");

    const cleanCard = page.locator('[data-slot="breakdown-chart"][data-surface="clean"]').first();
    await expect(cleanCard).toBeVisible();
    await expect(cleanCard.getByRole("button", { name: "已完成：96 项任务" })).toBeVisible();

    await cleanCard.getByRole("button", { name: "低" }).click();
    await cleanCard.getByRole("button", { name: "无" }).click();
    await expect(cleanCard.getByRole("button", { name: "已完成：44 项任务" })).toBeVisible();
    await expect(cleanCard.getByRole("button", { name: "显示全部" })).toBeVisible();

    await cleanCard.getByRole("button", { name: "显示全部" }).click();
    await expect(cleanCard.getByRole("button", { name: "已完成：96 项任务" })).toBeVisible();

    await cleanCard.getByRole("button", { name: /指标：任务数/ }).click();
    await cleanCard.getByRole("button", { name: "故事点" }).click();
    await expect(cleanCard.getByText("点", { exact: true })).toBeVisible();

    await page.setViewportSize({ width: 320, height: 840 });
    const overflow = await cleanCard.evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(overflow).toBeLessThanOrEqual(2);
  });
});
