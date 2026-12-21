import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "./support/test";

const ROUTE = "/components/filters";

test.describe("AskFilter 自然语言筛选组件", () => {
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

      const card = page.locator('[data-slot="ask-filter"]').first();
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

  test("支持自动编排重播、连线绘制、歧义消解、释义菜单切换、清空与 320px 窄屏无溢出", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(ROUTE);

    const card = page.locator('[data-slot="ask-filter"]').first();
    await card.scrollIntoViewIfNeeded();
    await expect(card).toBeVisible();

    await expect(card.getByRole("group", { name: "多慢才算慢？" })).toBeVisible({ timeout: 8000 });
    await expect(card.locator('[data-slot="ask-filter-count"]')).toContainText("–");

    const threadPaths = card.locator('[data-slot="ask-filter-threads"] g > path.matt-af-thread');
    await expect(threadPaths).toHaveCount(4);

    await card.getByRole("button", { name: /大于 500ms/ }).click();
    await expect(card.getByRole("group", { name: "多慢才算慢？" })).toHaveCount(0);
    await expect(card.getByRole("button", { name: /延迟.*大于 500ms/ })).toBeVisible();

    await card.getByRole("button", { name: /浏览器.*Safari/ }).click();
    const menu = page.getByRole("menu", { name: /选择“Safari”的筛选含义/ });
    await expect(menu).toBeVisible();

    await menu.getByRole("menuitemradio", { name: /仅 Safari · iOS/ }).click();
    await expect(menu).toHaveCount(0);
    await expect(card.getByRole("button", { name: /浏览器.*仅 Safari · iOS/ })).toBeVisible();

    const input = card.getByRole("textbox");
    await input.click();
    await page.keyboard.press("Backspace");
    await expect(card.getByText("按 Enter 重新解析")).toBeVisible();

    await card.getByRole("button", { name: "清空" }).click();
    await expect(input).toHaveValue("");
    await expect(card.getByRole("button", { name: "近一小时的搜索错误请求" })).toBeVisible();

    await card.getByRole("button", { name: "近一小时的搜索错误请求" }).click();
    await expect(card.locator('[data-slot="ask-filter-skeletons"]')).toBeVisible();
    await expect(card.getByRole("button", { name: /状态码.*5xx/ })).toBeVisible({ timeout: 5000 });

    await page.setViewportSize({ width: 320, height: 840 });
    const cardMetrics = await card.evaluate((el) => ({
      overflow: el.scrollWidth - el.clientWidth,
      width: el.getBoundingClientRect().width,
    }));
    expect(cardMetrics.overflow).toBeLessThanOrEqual(2);
    expect(cardMetrics.width).toBeLessThanOrEqual(320);
  });
});
