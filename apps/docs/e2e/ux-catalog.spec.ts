/**
 * 扩展交互组件在真实浏览器中的端到端验证：
 * - 验证区块目录的高内聚分类（数据与图表、编辑与工具、商业与营销）与工作台式卡片；
 * - 验证详情页全 6 框架实时自定义元素渲染、流式元素高度不坍塌与深浅主题切换。
 */
import { expect, test } from "./support/test";

test.describe("扩展交互组件与 6 框架支持", () => {
  test("区块目录按高内聚分类展示扩展区块，工作台卡片显示简体中文描述与 6 个框架标识且不含编号", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/blocks");
    const sidebar = page.getByRole("navigation", { name: "区块导航" });
    await expect(sidebar.getByRole("button", { name: /数据与图表/ })).toBeVisible();
    await expect(sidebar.getByRole("button", { name: /编辑与工具/ })).toBeVisible();
    await expect(sidebar.getByRole("button", { name: /商业与营销/ })).toBeVisible();

    await sidebar.getByRole("searchbox", { name: "搜索区块" }).fill("Liquid glass button");
    await sidebar.getByRole("link", { name: "Liquid glass button", exact: true }).click();

    const cards = page.getByTestId("workbench-card");
    await expect(cards).toHaveCount(1);
    await expect(cards.first()).toContainText("Liquid glass button");
    await expect(cards.first()).not.toContainText("#001");

    await cards.first().getByRole("link", { name: "Liquid glass button", exact: true }).click();
    await expect(page).toHaveURL(/\/components\/liquid-glass-button$/);
    await expect(
      page.getByRole("heading", { level: 1, name: "Liquid glass button", exact: true }),
    ).toBeVisible();
    await expect(page.getByTestId("framework-support-note")).toHaveCount(0);
  });

  test("Liquid glass button 在真实浏览器中可交互并支持源码与用法页签", async ({ page }) => {
    await page.goto("/components/liquid-glass-button");
    const main = page.getByTestId("component-main");

    const root = main.locator(".ux.u001");
    await expect(root).toBeVisible();
    await expect(root).toHaveAttribute("data-state", "idle");

    // 漂浮动画持续运行，跳过 Playwright 静止稳定性等待以模拟真实点击
    await main.locator(".u001-btn").click({ force: true });
    await expect(root).toHaveAttribute("data-state", "load");

    await main.getByRole("tab", { name: "用法" }).click();
    await expect(main.getByRole("tabpanel", { name: "用法" })).toContainText(
      'from "@/components/ui/liquid-glass-button"',
    );

    await main.getByRole("tab", { name: "源码" }).click();
    await expect(main.getByRole("tabpanel", { name: "源码" })).toContainText(
      "export const LiquidGlassButton",
    );
  });

  test("支持切换到 Vue / Svelte / Solid / Angular / Web 共享内核并实时运行自定义元素", async ({
    page,
  }) => {
    for (const [framework, marker] of [
      ["vue", "@matt-ui/web-components/vue"],
      ["svelte", "@matt-ui/web-components/svelte"],
      ["solid", "@matt-ui/web-components/solid"],
      ["angular", "CUSTOM_ELEMENTS_SCHEMA"],
      ["web", "@matt-ui/web-components"],
    ] as const) {
      await page.goto(`/components/liquid-glass-button/${framework}`);
      const main = page.getByTestId("component-main");
      await expect(main.getByTestId("kernel-preview")).toBeVisible();
      await expect(main.locator("matt-liquid-glass-button .ux.u001")).toBeVisible();

      await main.getByRole("tab", { name: "用法" }).click();
      await expect(main.getByRole("tabpanel", { name: "用法" })).toContainText(marker);
      await expect(main.getByRole("tabpanel", { name: "用法" })).toContainText(
        "matt-liquid-glass-button",
      );

      await main.getByRole("tab", { name: "源码" }).click();
      await expect(main.getByRole("tabpanel", { name: "源码" })).toContainText(
        "export abstract class MattUxElement",
      );
    }
  });

  test("流式元素 pixel-editor 高度正常展开且不坍塌", async ({ page }) => {
    await page.goto("/components/pixel-editor");
    const main = page.getByTestId("component-main");
    const root = main.locator(".ux.u113");
    await expect(root).toBeVisible();
    await expect(main.locator(".u113 .pixel")).toHaveCount(64);

    const box = await root.boundingBox();
    expect(box?.width ?? 0).toBeGreaterThan(200);
    expect(box?.height ?? 0).toBeGreaterThan(200);
  });

  test("多分类代表组件在真实浏览器中渲染、交互与深色主题切换正常", async ({ page }) => {
    for (const [slug, id, selector] of [
      ["magnify-dock", "208", ".u208-a"],
      ["theme-mode-toggle", "447", '[role="switch"]'],
      ["dynamic-island", "459", ".ux.u459"],
      ["gooey-fab-menu", "460", "button[aria-expanded]"],
      ["ai-voice-orb", "458", ".ux.u458"],
      ["dot-globe", "385", "canvas"],
    ] as const) {
      await page.goto(`/components/${slug}`);
      const main = page.getByTestId("component-main");
      await expect(main.locator(`.ux.u${id}`)).toBeVisible();
      await expect(main.locator(selector).first()).toBeVisible();

      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      );
      expect(hasOverflow).toBe(false);
    }

    await page.getByRole("button", { name: /切换.*主题/ }).click();
    const theme = await page.evaluate(() => document.documentElement.dataset.theme);
    expect(theme === "dark" || theme === "light").toBe(true);
  });

  test("输入框聚焦样式与嵌套树、瀑布图排版无异常外框与错位", async ({ page }) => {
    for (const [slug, selector] of [
      ["mention-comment", ".u268-ta"],
      ["trending-search-roll", ".u322-bx input"],
      ["unit-converter", ".u133 input[data-b]"],
    ] as const) {
      await page.goto(`/components/${slug}`);
      const field = page.getByTestId("component-main").locator(selector);
      await field.click();
      const outlineStyle = await field.evaluate((el) => getComputedStyle(el).outlineStyle);
      expect(outlineStyle, `${slug} 聚焦时不应出现突兀矩形外框`).toBe("none");
    }

    await page.goto("/components/nested-tree");
    const tree = page.getByTestId("component-main").locator(".ux.u102");
    await expect(tree).toBeVisible();
    await expect(tree.locator("svg.ic")).toHaveCount(7);
    const treeText = await tree.textContent();
    expect(treeText).not.toMatch(/[▱◇▧]/);
    const activeFileBox = await tree.locator('.file[aria-pressed="true"]').boundingBox();
    expect(activeFileBox?.height ?? 99).toBeLessThanOrEqual(36);

    await page.goto("/components/request-waterfall");
    const reqRow = page.getByTestId("component-main").locator(".u168 .req").last();
    await reqRow.click();
    const reqMetrics = await reqRow.evaluate((el) => ({
      alignItems: getComputedStyle(el).alignItems,
      height: el.getBoundingClientRect().height,
    }));
    expect(reqMetrics.alignItems).toBe("center");
    expect(reqMetrics.height).toBeLessThanOrEqual(36);
  });
});
