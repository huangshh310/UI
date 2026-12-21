import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "./support/test";

test.describe("Trace 页面 RunTrace 运行瀑布图交互、无障碍与响应式", () => {
  for (const theme of ["light", "dark"] as const) {
    test(`在 ${theme} 主题下无 axe 违规且桌面无横向溢出`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.goto("/components/trace");
      await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
      await expect(page.locator('[data-slot="run-trace"]').first()).toBeVisible();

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

  test("支持 Story/Steps 视角切换、批准与拒绝审批流，且 320px 窄屏无横向溢出", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/components/trace#run-waterfall");

    const waterfall = page.locator("#run-waterfall [data-slot='run-trace']").first();
    await expect(waterfall).toBeVisible();
    await expect(waterfall.locator('[data-slot="run-trace-approval"]')).toContainText(
      "向 Jonas Weber 退款 $1,067",
    );

    await waterfall.getByRole("tab", { name: "Steps" }).click();
    await expect(waterfall).toContainText("policy_check");
    await expect(waterfall).toContainText("search_policy");

    await waterfall.getByRole("tab", { name: "Story" }).click();
    await waterfall.getByRole("button", { name: "批准" }).click();
    await expect(waterfall.locator('[data-slot="run-trace-approval"]')).toHaveCount(0);
    await expect(waterfall).toContainText("已向 Jonas 发送回复与退款回执");

    await page.locator("#run-waterfall").getByRole("button", { name: "重置审批状态" }).click();
    await waterfall.getByRole("button", { name: "拒绝" }).click();
    await expect(waterfall).toContainText("已通知 Jonas 退款申请未获批准");

    await page.setViewportSize({ width: 320, height: 840 });
    const overflow = await waterfall.evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(overflow).toBeLessThanOrEqual(2);
  });
});
