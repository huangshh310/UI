import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "./support/test";

test.describe("CommandMenu 展示页内嵌双表面、助手兜底与无障碍", () => {
  for (const theme of ["light", "dark"] as const) {
    test(`在${theme}主题下无 axe 违规且桌面无横向溢出`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.goto("/components/command-menu");
      await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
      await expect(page.locator('[data-slot="command-menu"][data-surface="clean"]')).toBeVisible();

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

  test("支持内嵌 Clean 面板命令执行反馈、AI 助手兜底检索，且 320px 窄屏无横向溢出", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/components/command-menu");

    const cleanPanel = page.locator('[data-slot="command-menu"][data-surface="clean"]').first();
    const footer = cleanPanel.locator('[data-slot="command-footer"]');
    await cleanPanel.getByRole("option", { name: /撰写邮件/ }).click();
    await expect(footer).toContainText("撰写邮件");

    const input = cleanPanel.getByRole("combobox", { name: "Clean 快捷命令面板" });
    await input.fill("zzzzzz");
    await expect(cleanPanel.getByRole("option", { name: /询问助手关于 “zzzzzz”/ })).toBeVisible();
    await cleanPanel.getByRole("option", { name: /询问助手关于 “zzzzzz”/ }).click();
    await expect(footer).toContainText("询问助手关于 “zzzzzz”");

    await page.setViewportSize({ width: 320, height: 840 });
    const overflow = await cleanPanel.evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(overflow).toBeLessThanOrEqual(2);
  });

  test("模态弹框模式（工程指令与宽幅工作区）保持居中宽度与顶部留白", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/components/command-menu");

    for (const [btnName, minW, maxW] of [
      [/执行工程指令/, 420, 540],
      [/工作区快速动作/, 500, 600],
    ] as const) {
      await page.getByRole("button", { name: btnName }).click();
      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();
      const box = await dialog.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.width).toBeGreaterThanOrEqual(minW);
      expect(box!.width).toBeLessThanOrEqual(maxW);
      expect(box!.y).toBeGreaterThanOrEqual(80);
      expect(Math.abs(box!.x + box!.width / 2 - 640)).toBeLessThanOrEqual(8);
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
    }
  });
});
