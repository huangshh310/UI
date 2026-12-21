import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "./support/test";

test.describe("MCP Install 页面交互、无障碍与响应式", () => {
  for (const theme of ["light", "dark"] as const) {
    test(`在 ${theme} 主题下无 axe 违规且桌面无横向溢出`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.goto("/components/mcp-install");
      await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
      await expect(page.locator('[data-slot="mcp-install"]').first()).toBeVisible();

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

  test("支持编辑器切换、本地密钥生成、复制等待到已连接闭环及 320px 窄屏无横向溢出", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/components/mcp-install");

    const card = page.locator('[data-slot="mcp-install"]').first();
    await expect(card).toBeVisible();
    await expect(card).toContainText("将 Northwind 添加到 Cursor");

    await card.getByRole("tab", { name: "Claude Code" }).click();
    await expect(card).toContainText("终端命令");
    await card.getByRole("button", { name: /复制命令/ }).click();
    await expect(card).toContainText("等待 Claude Code 连接…");
    await expect(card).toContainText("已连接到 Claude Code · 10 个工具", { timeout: 5000 });

    await card.getByRole("tab", { name: "Claude", exact: true }).click();
    await expect(card.getByRole("radio", { name: "当前项目" })).toBeDisabled();

    await card.getByText("本地").click();
    await expect(card).toContainText("YOUR_API_KEY");
    await card.getByRole("tab", { name: "Zed" }).click();
    await expect(card).toContainText("context_servers");

    await page.setViewportSize({ width: 320, height: 840 });
    const overflow = await card.evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(overflow).toBeLessThanOrEqual(2);
  });
});
