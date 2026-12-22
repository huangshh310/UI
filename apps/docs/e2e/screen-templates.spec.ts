import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "./support/test";

test.describe("整页屏幕模板（AppShell 与多领域模板）交互与双主题无障碍", () => {
  for (const theme of ["light", "dark"] as const) {
    test(`App Shell Flat 在 ${theme} 主题下无 axe 违规且无横向溢出`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.goto("/components/app-shell-flat");
      await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
      await expect(page.locator('[data-slot="app-shell"]').first()).toBeVisible();

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(1);

      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(
        violations.map(
          ({ id, help, nodes }) =>
            `${id}: ${help}; ${nodes.map((n) => `${n.html} -> ${n.failureSummary}`).join(" | ")}`,
        ),
      ).toEqual([]);
    });
  }

  test("App Shell Flat 支持折叠侧栏、命令面板搜索与右侧多标签工作区操作", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/components/app-shell-flat");

    const shell = page.locator('[data-slot="app-shell"]').first();
    await expect(shell).toBeVisible();
    await expect(shell).toHaveAttribute("data-frame", "flat");

    await shell.getByRole("button", { name: "折叠侧边栏" }).click();
    await expect(shell).toHaveAttribute("data-sidebar-collapsed", "true");
    await shell.getByRole("button", { name: "展开侧边栏" }).click();
    await expect(shell).toHaveAttribute("data-sidebar-collapsed", "false");

    await shell.getByRole("button", { name: /搜索/ }).click();
    const dialog = shell.locator('[data-slot="app-shell-command-dialog"]');
    await expect(dialog).toBeVisible();
    await dialog.getByRole("searchbox").fill("文件夹");
    await dialog.getByRole("button", { name: /前往文件夹/ }).click();
    await expect(dialog).toBeHidden();

    await shell.getByRole("button", { name: "新标签页" }).click();
    await expect(shell.getByRole("tab")).toHaveCount(2);
    await shell.getByRole("button", { name: "关闭工作区面板" }).click();
    await expect(shell).toHaveAttribute("data-workspace-open", "false");
  });

  test("多领域代表屏幕模板（AI 对话、工作区、设置、智能体运维）在详情页正常渲染且无 axe 违规", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 1280, height: 900 });

    for (const slug of [
      "assistant-home-screen",
      "crm-screen",
      "settings-preferences-screen",
      "agent-hq-screen",
    ]) {
      await page.goto(`/components/${slug}`);
      await expect(page.locator(`[data-slot="${slug}"]`).first()).toBeVisible();
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(
        violations.map(
          ({ id, help, nodes }) =>
            `${id}: ${help}; ${nodes.map((n) => `${n.html} -> ${n.failureSummary}`).join(" | ")}`,
        ),
      ).toEqual([]);
    }
  });
});
