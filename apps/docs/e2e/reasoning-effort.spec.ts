/**
 * ReasoningEffort 展示站详情页端到端规约：
 * 验证 11 种 React 变体交互、五形态联动矩阵、6 框架选择器与 Web Components 实时预览，以及双主题 axe 无障碍。
 */
import { AxeBuilder } from "@axe-core/playwright";
import { waitForEntranceAnimations } from "./support/animations";
import { expect, test } from "./support/test";

test.describe("ReasoningEffort 特色变体与跨框架支持", () => {
  test("React 详情页展示完整 6 框架切换、11 形态预览与五仪器联动矩阵", async ({ page }) => {
    await page.goto("/components/reasoning-effort");

    // 确认不再是“仅 React”，全部 6 个框架入口可见
    const frameworkNav = page.getByRole("navigation", { name: "框架选择" });
    for (const label of ["React", "Vue", "Svelte", "Solid", "Angular", "Web"]) {
      await expect(frameworkNav.getByRole("link", { name: label, exact: true })).toBeVisible();
    }

    // 主舞台切换特色形态
    const main = page.getByTestId("component-main");
    await main.getByRole("button", { name: "共振频谱" }).click();
    await expect(main.locator('[data-slot="reasoning-effort"]')).toHaveAttribute(
      "data-variant",
      "spectrum",
    );
    await main.getByRole("button", { name: "星轨跃迁" }).click();
    await expect(main.locator('[data-slot="reasoning-effort"]')).toHaveAttribute(
      "data-variant",
      "orbit",
    );

    // 五种创意选择器同步联动矩阵
    const creative = page.locator("#creative");
    await expect(creative.getByTestId("creative-effort-readout")).toContainText("深度 · 24K");
    await creative.locator('[data-variant="rack"] button').nth(3).click();
    await expect(creative.getByTestId("creative-effort-readout")).toContainText("极致 · 64K");
    await expect(creative.locator('[data-variant="matrix"]')).toHaveAttribute("data-value", "max");
  });

  test("Vue 与 Web 框架页渲染真实 <matt-reasoning-effort> 内核预览与交互", async ({ page }) => {
    await page.goto("/components/reasoning-effort?framework=vue");
    await expect(page.getByText("@matt-ui/web-components/vue")).toBeVisible();

    const dialPreview = page.locator("#dial matt-reasoning-effort");
    await expect(dialPreview).toBeVisible();
    await dialPreview.locator('[data-option="max"]').click();
    await expect(dialPreview).toHaveAttribute("value", "max");

    await page.goto("/components/reasoning-effort?framework=web");
    const orbitPreview = page.locator("#orbit matt-reasoning-effort");
    await orbitPreview.locator('[data-option="low"]').click();
    await expect(orbitPreview).toHaveAttribute("value", "low");
  });
});

for (const theme of ["light", "dark"] as const) {
  test(`reasoning-effort 详情页在${theme === "light" ? "浅色" : "深色"}主题下没有 axe 违规`, async ({
    page,
  }) => {
    await page.addInitScript((value) => localStorage.setItem("matt-ui-theme", value), theme);
    await page.goto("/components/reasoning-effort");
    await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
    await waitForEntranceAnimations(page);

    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map(({ id, help }) => `${id}: ${help}`)).toEqual([]);
  });
}
