import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "./support/test";

const ROUTE = "/components/emoji-field";

test.describe("EmojiField 圆形球面表情与符号选择器", () => {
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

      const card = page.locator('[data-slot="emoji-field"]').first();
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

  test("支持画布渲染、分类切换、实时搜索、键盘插入发送与 320px 窄屏无溢出", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(ROUTE);

    const card = page.locator('[data-slot="emoji-field"]').first();
    await expect(card).toBeVisible();

    const canvas = card.locator('[data-slot="emoji-field-canvas"]');
    const box = await canvas.boundingBox();
    expect(box?.width ?? 0).toBeGreaterThan(200);
    expect(box?.height ?? 0).toBeGreaterThan(200);

    await expect(card.locator('[data-slot="emoji-field-meta"]')).toContainText("发烫笑脸");

    await card.getByRole("tab", { name: "自然" }).click();
    await expect(card.locator('[data-slot="emoji-field-meta"]')).toContainText("自然");

    const search = card.getByRole("searchbox");
    await search.fill("fire");
    await expect(card.getByText("1 项匹配")).toBeVisible();
    await expect(card.locator('[data-slot="emoji-field-meta"]')).toContainText("火焰");

    await search.fill("zzzzzz");
    await expect(card.getByText("未找到匹配项")).toBeVisible();

    await search.fill("");
    const field = card.getByRole("application");
    await field.focus();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("Enter");

    const composer = card.getByRole("textbox");
    await expect(composer).toHaveValue(/Ship it .+/);

    await card.getByRole("button", { name: "发送" }).click();
    await expect(composer).toHaveValue("");
    await expect(page.getByText("已发送")).toBeVisible();

    await page.setViewportSize({ width: 320, height: 840 });
    const cardMetrics = await card.evaluate((el) => ({
      overflow: el.scrollWidth - el.clientWidth,
      width: el.getBoundingClientRect().width,
    }));
    expect(cardMetrics.overflow).toBeLessThanOrEqual(2);
    expect(cardMetrics.width).toBeLessThanOrEqual(320);
  });
});
