import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "./support/test";

test.describe("AgentCircuit 展示页交互、无障碍与响应式", () => {
  for (const theme of ["light", "dark"] as const) {
    test(`在 ${theme} 主题下无 axe 违规且桌面无横向溢出`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.goto("/components/agent-circuit");
      await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
      await expect(page.locator('[data-slot="agent-circuit"]').first()).toBeVisible();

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

  test("支持失败重试断点续跑、点击调用块检查返回结果且 320px 无横向溢出", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/components/agent-circuit");

    const hero = page.locator('[data-slot="agent-circuit"]').first();
    await expect(hero).toHaveAttribute("data-phase", "stopped");
    await expect(hero).toContainText("未完成退款");
    await expect(hero).toContainText("4 次 · 1m 30s");

    await hero.locator('[data-slot="agent-circuit-call"][data-kind="fail"]').first().click();
    await expect(hero).toContainText("30 秒网关超时");

    await hero.getByRole("button", { name: "重试退款" }).click();
    await expect(hero).toHaveAttribute("data-phase", "done", { timeout: 10000 });
    await expect(hero).toContainText("已退款 $38");
    await expect(hero).toContainText("5 次 · 1m 31s");

    await page.setViewportSize({ width: 320, height: 840 });
    const overflow = await hero.evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(overflow).toBeLessThanOrEqual(2);
  });
});
