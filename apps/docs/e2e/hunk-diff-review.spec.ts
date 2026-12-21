import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "./support/test";

test.describe("AI Diff Review 页面 HunkDiffReview 交互、无障碍与响应式", () => {
  for (const theme of ["light", "dark"] as const) {
    test(`在 ${theme} 主题下无 axe 违规且桌面无横向溢出`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.goto("/components/ai-diff-review");
      await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
      await expect(page.locator('[data-slot="hunk-diff-review"]').first()).toBeVisible();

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

  test("支持单块裁决、撤销、分栏切换、应用变更与 320px 窄屏无横向溢出", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/components/ai-diff-review#hunk-review");

    const card = page.locator("#hunk-review [data-slot='hunk-diff-review']").first();
    await expect(card).toBeVisible();
    await expect(card).toContainText("剩余 3 / 3 项待审");

    const firstHunk = card.locator('[data-hunk-id="limits"]');
    await firstHunk.getByRole("button", { name: /接受/ }).click();
    await expect(firstHunk).toContainText("已接受");

    const secondHunk = card.locator('[data-hunk-id="refund"]');
    await secondHunk.getByRole("button", { name: /拒绝/ }).click();
    await expect(secondHunk).toContainText("已拒绝");
    await secondHunk.getByRole("button", { name: "撤销" }).click();
    await expect(card).toContainText("剩余 2 / 3 项待审");

    await card.getByRole("tab", { name: "分栏" }).click();
    await expect(card).toHaveAttribute("data-view", "split");

    await card.getByRole("button", { name: "全部接受" }).click();
    await card.getByRole("button", { name: /应用 3 处变更/ }).click();
    await expect(card).toContainText("已应用到 refunds.ts");

    await page.setViewportSize({ width: 320, height: 840 });
    const overflow = await card.evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(overflow).toBeLessThanOrEqual(2);
  });
});
