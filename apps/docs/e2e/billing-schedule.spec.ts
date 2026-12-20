import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "./support/test";

test.describe("BillingSchedule 展示页交互、无障碍与响应式", () => {
  for (const theme of ["light", "dark"] as const) {
    test(`在${theme}主题下无 axe 违规且桌面无横向溢出`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme });
      await page.goto("/components/billing-schedule");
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

  test("支持完整排期交互、实时金额与最低消费计算，且 320px 窄屏无横向溢出", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/components/billing-schedule");

    const cleanCard = page.locator('[data-slot="billing-schedule"][data-surface="clean"]').first();
    await expect(cleanCard).toBeVisible();

    await cleanCard.getByRole("button", { name: /持续周期/ }).click();
    await cleanCard.getByRole("button", { name: "3 个月" }).click();
    await expect(cleanCard.getByText("2026年3月31日")).toBeVisible();

    await cleanCard.getByRole("button", { name: "添加产品" }).click();
    await cleanCard.getByRole("button", { name: /平台企业版许可/ }).click();
    await expect(cleanCard.getByText("$8,599.00")).toBeVisible();

    await cleanCard.getByRole("button", { name: "添加折扣" }).click();
    await cleanCard.getByRole("button", { name: "添加最低消费" }).click();
    await expect(cleanCard.getByText("适用最低消费")).toBeVisible();
    await expect(cleanCard.getByText("$10,000.00", { exact: true })).toBeVisible();

    await page.setViewportSize({ width: 320, height: 840 });
    const overflow = await cleanCard.evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(overflow).toBeLessThanOrEqual(2);
  });
});
