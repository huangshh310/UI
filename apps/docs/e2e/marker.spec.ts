/**
 * Marker 核心组件的 6 组展示示例交互与浅/深双主题 Axe 无障碍校验。
 */
import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "./support/test";

test("Marker：6 组示例完整渲染，多态链接与按钮交互正常", async ({ page }) => {
  await page.goto("/components/marker");
  await expect(page.getByTestId("specimen-block")).toHaveCount(6);

  const basic = page.locator("#basic");
  await expect(basic.getByText("规划阶段")).toBeVisible();

  const interactive = page.locator("#interactive");
  await expect(interactive.getByRole("link", { name: "查看合并请求 #412" })).toBeVisible();
  const revertBtn = interactive.getByRole("button", { name: "撤回此次改动" });
  await revertBtn.click();
  await expect(interactive.getByText(/已撤回本次改动/)).toBeVisible();
  await expect(interactive.getByRole("button", { name: "重新应用此次改动" })).toBeVisible();
});

for (const theme of ["light", "dark"] as const) {
  test(`marker 详情页在${theme === "light" ? "浅色" : "深色"}主题下没有 axe 违规`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: theme });
    await page.goto("/components/marker");

    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(
      violations.map(
        ({ id, help, nodes }) =>
          `${id}: ${help}; ${nodes.map((node) => `${node.target.join(" ")} (${node.failureSummary ?? ""})`).join(" | ")}`,
      ),
    ).toEqual([]);
  });
}
