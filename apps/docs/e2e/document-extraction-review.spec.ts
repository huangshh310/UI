import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "./support/test";

test.describe("Extraction Review 页面 DocumentExtractionReview 交互、无障碍与响应式", () => {
  for (const theme of ["light", "dark"] as const) {
    test(`在 ${theme} 主题下无 axe 违规且桌面无横向溢出`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.goto("/components/extraction-review");
      await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
      await expect(page.locator('[data-slot="document-extraction-review"]').first()).toBeVisible();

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

  test("支持悬停连线、顺序风险队列确认与入账审批、挂起阻断及 320px 窄屏无横向溢出", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/components/extraction-review#document-extract");

    const card = page.locator("#document-extract [data-slot='document-extraction-review']").first();
    await expect(card).toBeVisible();
    await expect(card).toContainText("1 / 2");
    await expect(card).toContainText("收款账户已变更");
    await expect(card.locator('[data-slot="document-extract-wire"]')).toBeVisible();

    const totalRow = card.locator('[data-extract-row="total"]');
    await totalRow.hover();
    await expect(card.locator('[data-extract-box="total"]')).toHaveAttribute(
      "data-pointed",
      "true",
    );
    await expect(card.locator('[data-slot="document-extract-wire"]')).toHaveAttribute(
      "data-wire-tone",
      "trail",
    );

    const approveBtn = card.getByRole("button", { name: "批准并入账" });
    await expect(approveBtn).toBeDisabled();

    await card.getByRole("button", { name: "确认新账户无误" }).click();
    await expect(card).toContainText("2 / 2");
    await expect(card).toContainText("采购单号来自邮件正文");

    await card.getByRole("button", { name: "采用 PO-7731" }).click();
    await expect(card).toContainText("已全部核对，人工确认 2 项。");
    await expect(approveBtn).toBeEnabled();

    await approveBtn.click();
    await expect(card.getByRole("button", { name: "已入账" })).toBeVisible();
    await expect(card).toContainText("已批准并入账。");

    const holdCard = page
      .locator("#document-extract-hold [data-slot='document-extraction-review']")
      .first();
    await expect(holdCard).toContainText("已挂起：收款账户。");
    await expect(holdCard.getByRole("button", { name: "批准并入账" })).toBeDisabled();

    await page.setViewportSize({ width: 320, height: 840 });
    const overflow = await card.evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(overflow).toBeLessThanOrEqual(2);
  });
});
