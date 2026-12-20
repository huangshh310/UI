import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "./support/test";

test.describe("Menu 与 ContextMenu 双表面增强页交互、无障碍与响应式", () => {
  for (const route of ["/components/menu", "/components/context-menu"] as const) {
    for (const theme of ["light", "dark"] as const) {
      test(`${route} 在 ${theme} 主题下无 axe 违规且桌面无横向溢出`, async ({ page }) => {
        await page.setViewportSize({ width: 1280, height: 900 });
        await page.goto(route);
        await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
        await expect(page.locator('[data-demo-surface="clean"]').first()).toBeVisible();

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
  }

  test("Menu 支持排序单选、keepOpen 复选、级联子菜单且 320px 无溢出", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/components/menu");

    const cleanCard = page.locator('[data-demo-surface="clean"]').first();
    await expect(cleanCard).toBeVisible();

    await cleanCard.getByRole("button", { name: /排序：最新/ }).click();
    await expect(page.getByRole("menu")).toBeVisible();
    await page.getByRole("menuitemradio", { name: "耗时最长" }).click();
    await expect(cleanCard.getByRole("button", { name: /排序：耗时最长/ })).toBeVisible();

    await cleanCard.getByRole("button", { name: "操作 夜间评测" }).click();
    const popup = page.locator('[data-slot="menu"][data-surface="clean"]').first();
    await expect(popup).toBeVisible();

    const notifyItem = popup.getByRole("menuitemcheckbox", { name: "完成后通知" });
    await expect(notifyItem).toHaveAttribute("aria-checked", "true");
    await notifyItem.click();
    await expect(notifyItem).toHaveAttribute("aria-checked", "false");

    await popup.getByRole("menuitem", { name: /移动到/ }).hover();
    const archiveRadio = page.getByRole("menuitemradio", { name: "归档" });
    await expect(archiveRadio).toBeVisible();
    await archiveRadio.click();
    await expect(cleanCard).toContainText("已移动到「归档」");

    await page.setViewportSize({ width: 320, height: 840 });
    const overflow = await cleanCard.evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(overflow).toBeLessThanOrEqual(2);
  });

  test("ContextMenu 支持文件行与空白区动态目标菜单、子菜单且 320px 无溢出", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/components/context-menu");

    const cleanCard = page.locator('[data-demo-surface="clean"]').first();
    await expect(cleanCard).toBeVisible();

    const fileRow = cleanCard.locator('[data-file-id="export-ts"]');
    await fileRow.click({ button: "right" });
    const popup = page.locator('[data-slot="context-menu"][data-surface="clean"]').first();
    await expect(popup).toBeVisible();
    await expect(popup).toContainText("export.ts");

    await popup.getByRole("menuitem", { name: /移动到/ }).hover();
    const experimentsRadio = page.getByRole("menuitemradio", { name: "实验区" });
    await expect(experimentsRadio).toBeVisible();
    await experimentsRadio.click();
    await expect(cleanCard).toContainText("已移动到「实验区」");

    await cleanCard.locator('[data-space-area="true"]').click({ button: "right" });
    const spacePopup = page.locator('[data-slot="context-menu"][data-surface="clean"]').first();
    await expect(spacePopup).toContainText("工作空间");
    await spacePopup.getByRole("menuitem", { name: /新建文件/ }).click();
    await expect(cleanCard).toContainText("已新建「运行笔记-");

    await page.setViewportSize({ width: 320, height: 840 });
    const overflow = await cleanCard.evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(overflow).toBeLessThanOrEqual(2);
  });
});
