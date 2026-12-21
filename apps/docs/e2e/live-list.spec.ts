import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "./support/test";

const ROUTE = "/components/live-list";

test.describe("LiveList 多人实时协作分组清单", () => {
  for (const theme of ["light", "dark"] as const) {
    test(`在 ${theme} 主题下全页无 Axe 无障碍违规且桌面无横向溢出`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.addInitScript((nextTheme) => {
        window.localStorage.setItem("matt-ui-theme", nextTheme);
      }, theme);
      await page.goto(ROUTE);
      await page.evaluate(
        (nextTheme) => document.documentElement.setAttribute("data-theme", nextTheme),
        theme,
      );

      const card = page.locator('[data-slot="live-list"]').first();
      await expect(card).toBeVisible();
      await page.waitForTimeout(220);

      const desktopOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(desktopOverflow).toBeLessThanOrEqual(1);

      const scan = await new AxeBuilder({ page }).analyze();
      expect(scan.violations).toEqual([]);
    });
  }

  test("支持勾选沉降、#分组补全录入、阅读冻结浮标与 320px 窄屏无溢出", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(ROUTE);

    const firstCard = page.locator('[data-slot="live-list"]').first();
    await expect(firstCard).toBeVisible();

    const input = firstCard.locator('[data-slot="live-list-input"]');
    await input.fill("确认灰度监控告警 #la");
    await expect(firstCard.locator('[data-slot="live-list-group-popover"]')).toBeVisible();
    await input.press("Tab");
    await expect(input).toHaveValue("确认灰度监控告警 #launch ");
    await input.press("Enter");
    await expect(firstCard.getByText("确认灰度监控告警")).toBeVisible();

    const controlledCard = page.locator('[data-slot="live-list"]', { hasText: "周末露营清单" });
    await expect(controlledCard).toBeVisible();
    await expect(page.locator('[data-slot="controlled-summary"]')).toContainText("2 / 5");

    const tripCheck = controlledCard.getByRole("checkbox", { name: /检查双人帐篷防风绳与地钉/ });
    await tripCheck.click();
    await expect(page.locator('[data-slot="controlled-summary"]')).toContainText("3 / 5");

    await page.getByRole("button", { name: "模拟队友推送" }).click();
    await expect(page.locator('[data-slot="controlled-summary"]')).toContainText("3 / 6");
    await expect(controlledCard.getByText("带一套备用头灯电池")).toBeVisible();

    await page.getByRole("button", { name: "重播协作" }).first().click();
    await firstCard.locator('[data-slot="live-list-surface"]').hover();
    const newPill = firstCard.locator('[data-slot="live-list-new-pill"]');
    await expect(newPill).toBeVisible({ timeout: 5000 });
    await newPill.click();
    await expect(firstCard.getByText("录制 20 秒核心交互演示短片")).toBeVisible();

    await page.setViewportSize({ width: 320, height: 840 });
    const cardMetrics = await firstCard.evaluate((el) => ({
      overflow: el.scrollWidth - el.clientWidth,
      width: el.getBoundingClientRect().width,
    }));
    expect(cardMetrics.overflow).toBeLessThanOrEqual(2);
    expect(cardMetrics.width).toBeLessThanOrEqual(320);
  });
});
