import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "./support/test";

test.describe("InferenceTrace 展示页交互、无障碍与响应式", () => {
  for (const theme of ["light", "dark"] as const) {
    test(`在 ${theme} 主题下无 axe 违规且桌面无横向溢出`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.goto("/components/inference-trace");
      await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
      await expect(page.locator('[data-slot="inference-trace"]').first()).toBeVisible();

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

  test("支持生成态/完成态切换、冷热缓存对比，且 320px 窄屏无横向溢出", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/components/inference-trace");

    const cleanCard = page.locator('[data-slot="inference-trace"][data-surface="clean"]').first();
    await expect(cleanCard).toContainText("已完成 5.63 s");
    await expect(cleanCard).toContainText("43.1 tok/s");

    await page.getByRole("button", { name: "生成中 2.65 s" }).first().click();
    await expect(cleanCard).toContainText("生成中 2.65 s");
    await expect(cleanCard).toContainText("62");

    await page.getByRole("button", { name: "热缓存（权重常驻显存）" }).click();
    const compareCard = page.locator('[data-slot="inference-trace"]').last();
    await expect(compareCard).toContainText("420 ms");
    await expect(compareCard).toContainText("52.8 tok/s");

    await page.setViewportSize({ width: 320, height: 840 });
    const overflow = await cleanCard.evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(overflow).toBeLessThanOrEqual(2);
  });
});
