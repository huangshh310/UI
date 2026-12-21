import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "./support/test";

test.describe("Dropzone 展示页交互、无障碍与响应式", () => {
  for (const theme of ["light", "dark"] as const) {
    test(`在 ${theme} 主题下无 axe 违规且桌面无横向溢出`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.goto("/components/dropzone");
      await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
      await expect(page.locator('[data-slot="dropzone"]').first()).toBeVisible();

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

  test("支持失败重试、单条移除、一键清空、上传态切换与 320px 窄屏无溢出", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/components/dropzone");

    const cleanCard = page.locator('[data-slot="dropzone"][data-surface="clean"]').first();
    await expect(cleanCard).toContainText("已上传 2 / 4");

    await cleanCard.getByRole("button", { name: "重试 Budget-2027.xlsx" }).click();
    await expect(cleanCard).toContainText("已上传 3 / 4", { timeout: 6000 });

    await cleanCard.getByRole("button", { name: "移除 Product-Demo.mp4" }).click();
    await expect(cleanCard).toContainText("已上传 3 个文件");

    await cleanCard.getByRole("button", { name: "清空" }).click();
    await expect(cleanCard).toContainText("暂无文件");

    await page.getByRole("button", { name: "上传进行中" }).first().click();
    await expect(cleanCard).toContainText("正在上传 3 / 4");

    await page.setViewportSize({ width: 320, height: 840 });
    const overflow = await cleanCard.evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(overflow).toBeLessThanOrEqual(2);
  });
});
