import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "./support/test";

test.describe("Combobox 展示页分组、动态创建、双表面与无障碍", () => {
  for (const theme of ["light", "dark"] as const) {
    test(`在${theme}主题下无 axe 违规且桌面无横向溢出`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.goto("/components/combobox");
      await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
      await expect(page.locator('[data-slot="combobox"]').first()).toBeVisible();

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

  test("支持 Clean 分组筛选、动态邀请新评审人与 +N 芯片折叠，且 320px 窄屏无横向溢出", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/components/combobox");

    const cleanInput = page.getByRole("combobox", { name: "评审人（Clean）" });
    await cleanInput.click();
    await expect(page.getByText("设计", { exact: true }).first()).toBeVisible();
    await expect(page.getByText("2 项已选")).toBeVisible();

    await cleanInput.fill("Alex Rivera");
    await expect(page.getByText("未找到匹配的评审人")).toBeVisible();
    await page.getByRole("button", { name: "邀请 “Alex Rivera”" }).click();
    await expect(page.getByText("+1")).toBeVisible();
    await expect(page.getByText("3 项已选")).toBeVisible();

    await page.keyboard.press("Escape");
    await page.setViewportSize({ width: 320, height: 840 });
    const cleanBox = page.locator('[data-slot="combobox"][data-surface="clean"]').first();
    const overflow = await cleanBox.evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(overflow).toBeLessThanOrEqual(2);
  });
});
