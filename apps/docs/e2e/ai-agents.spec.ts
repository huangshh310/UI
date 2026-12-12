/**
 * AI 与智能体批次：13 个组件详情页在浅色与深色主题下的 axe 无障碍扫描与横向溢出检查。
 */
import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "./support/test";

const SLUGS = [
  "agent-handoff",
  "agent-inbox",
  "agent-tree",
  "change-summary",
  "comment-thread",
  "context-map",
  "decision-inbox",
  "email-draft",
  "notification-stack",
  "progress-tracker",
  "reaction-bar",
  "tips-panel",
  "trace-waterfall",
] as const;

for (const slug of SLUGS) {
  for (const theme of ["light", "dark"] as const) {
    test(`${slug} 在${theme}下无 axe 违规且无横向溢出`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme });
      await page.goto(`/components/${slug}`);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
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
