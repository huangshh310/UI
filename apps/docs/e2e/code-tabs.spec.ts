/**
 * 代码展示文件页签（CodeTabs）的端到端行为规约：
 * - 多文件示例以文件页签切换，复制当前选中文件
 * - 多文件共享内核源码以文件页签切换
 * - 单文件用法、源码与类型面板保持统一头部与复制入口
 * - 浅色/深色主题无障碍零违规，窄屏无横向溢出
 */
import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "./support/test";

test.describe("代码文件页签", () => {
  test("多文件示例代码以文件页签切换，复制当前文件且在双主题与窄屏下无障碍合规", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/components/prompt-input");

    const block = page.locator("#variants");
    await block.getByRole("tab", { name: "代码" }).click();

    const fileList = block.getByRole("tablist", { name: "代码文件" });
    const variantsTab = fileList.getByRole("tab", { name: "variants.tsx" });
    const dataTab = fileList.getByRole("tab", { name: "data.ts" });
    await expect(variantsTab).toHaveAttribute("aria-selected", "true");
    await expect(dataTab).toHaveAttribute("aria-selected", "false");
    await expect(block.getByRole("tabpanel", { name: "variants.tsx" })).toContainText(
      "PromptInputVariantsDemo",
    );

    await block.getByRole("button", { name: "复制 variants.tsx" }).click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
      "PromptInputVariantsDemo",
    );

    await dataTab.click();
    await expect(dataTab).toHaveAttribute("aria-selected", "true");
    await expect(block.getByRole("tabpanel", { name: "data.ts" })).toContainText(
      "DEMO_TOP_SUGGESTIONS",
    );
    await expect(block.getByRole("tabpanel", { name: "variants.tsx" })).toHaveCount(0);

    await block.getByRole("button", { name: "复制 data.ts" }).click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
      "DEMO_TOP_SUGGESTIONS",
    );

    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const theme of ["light", "dark"] as const) {
      await page.evaluate((next) => {
        document.documentElement.dataset.theme = next;
      }, theme);
      const result = await new AxeBuilder({ page }).include("#variants").analyze();
      expect(result.violations, `theme=${theme}`).toEqual([]);
    }

    await page.setViewportSize({ width: 320, height: 800 });
    const codeTabsBox = await block.locator('[data-slot="code-tabs"]').boundingBox();
    expect(codeTabsBox).not.toBeNull();
    expect(codeTabsBox!.width).toBeLessThanOrEqual(320);

    await page.setViewportSize({ width: 390, height: 800 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);
  });

  test("多文件 Web Components 内核源码以文件页签展示并独立复制", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/components/accordion/web");

    const main = page.getByTestId("component-main");
    await main.getByRole("tab", { name: "源码" }).click();

    const fileList = main.getByRole("tablist", { name: "代码文件" });
    const firstTab = fileList.getByRole("tab", { name: "accordion.ts" });
    const secondTab = fileList.getByRole("tab", { name: "accordion-item.ts" });
    await expect(firstTab).toHaveAttribute("aria-selected", "true");
    await expect(secondTab).toBeVisible();

    await secondTab.click();
    await expect(secondTab).toHaveAttribute("aria-selected", "true");
    await expect(main.getByRole("tabpanel", { name: "accordion-item.ts" })).toContainText(
      "matt-accordion-item",
    );

    await main.getByRole("button", { name: "复制 accordion-item.ts" }).click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
      "matt-accordion-item",
    );
  });

  test("单文件用法、源码与类型定义展示统一文件头部与复制按钮", async ({ page }) => {
    await page.goto("/components/button");

    const main = page.getByTestId("component-main");
    await main.getByRole("tab", { name: "用法" }).click();
    await expect(main.locator('[data-slot="code-tabs-header"]')).toContainText("usage.tsx");
    await expect(main.getByRole("button", { name: "复制用法" })).toBeVisible();

    await main.getByRole("tab", { name: "源码" }).click();
    await expect(main.locator('[data-slot="code-tabs-header"]')).toContainText(
      "components/ui/button.tsx",
    );
    await expect(main.getByRole("button", { name: "复制源码" })).toBeVisible();

    const typesSection = page.getByTestId("types-block");
    await expect(typesSection.locator('[data-slot="code-tabs-header"]')).toContainText(
      "button.types.ts",
    );
    await expect(typesSection.getByRole("button", { name: "复制类型定义" })).toBeVisible();
  });
});
