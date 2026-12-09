/**
 * 批次 2（EmptyState / DatePicker / DataTable / AdvancedDataTable / AnimatedFileUpload）
 * 扩充示例交互与浅/深双主题 Axe 无障碍校验。
 */
import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "./support/test";

const BATCH2_SLUGS = [
  "empty-state",
  "date-picker",
  "data-table",
  "advanced-data-table",
  "animated-file-upload",
] as const;

test("EmptyState：6 组示例与搜索推荐词回填、离线重试交互正常", async ({ page }) => {
  await page.goto("/components/empty-state");
  await expect(page.getByTestId("specimen-block")).toHaveCount(6);

  const search = page.locator("#search-empty");
  await search.getByRole("button", { name: "青瓷冰裂" }).click();
  await expect(search.getByText("已命中 12 组样本")).toBeVisible();

  const offline = page.locator("#offline");
  await offline.getByRole("button", { name: "重新连接" }).click();
  await expect(offline.getByText("已尝试重连 1 次，请稍候。")).toBeVisible();
});

test("DatePicker：6 组示例与下拉年月直达、季度预设交互正常", async ({ page }) => {
  await page.goto("/components/date-picker");
  await expect(page.getByTestId("specimen-block")).toHaveCount(6);

  const dropdown = page.locator("#dropdown-selector");
  await dropdown.getByRole("button", { name: /展览开幕日期/ }).click();
  await expect(page.getByRole("combobox", { name: "选择年份" })).toBeVisible();
  await page.keyboard.press("Escape");

  const quarter = page.locator("#quarter-presets");
  await quarter.getByRole("button", { name: /周期统计区间/ }).click();
  await page.getByRole("button", { name: "Q4 季度" }).click();
  await expect(quarter.getByRole("button", { name: /周期统计区间/ })).toContainText("10");
});

test("DataTable：5 组示例、可展开详情子行与内联状态切换正常", async ({ page }) => {
  await page.goto("/components/data-table");
  await expect(page.getByTestId("specimen-block")).toHaveCount(5);

  const exp = page.locator("#expandable");
  await exp.getByRole("button", { name: "展开第 1 行详情" }).click();
  await expect(exp.getByText(/高白泥 72%/)).toBeVisible();

  const inline = page.locator("#inline-actions");
  await inline.getByRole("button", { name: "空态" }).click();
  await expect(inline.getByText("当前展柜暂无登记器物")).toBeVisible();
});

test("AdvancedDataTable 与 AnimatedFileUpload 扩充示例交互正常", async ({ page }) => {
  await page.goto("/components/advanced-data-table");
  await expect(page.getByTestId("specimen-block")).toHaveCount(4);
  const inv = page.locator("#studio-inventory");
  await inv.getByRole("button", { name: "导出 CSV" }).click();
  await expect(inv.getByText(/已导出 5 条作品档案 CSV/)).toBeVisible();

  await page.goto("/components/animated-file-upload");
  await expect(page.getByTestId("specimen-block")).toHaveCount(5);
  const gallery = page.locator("#gallery-drop");
  await gallery.getByRole("button", { name: "添加示例样张" }).click();
  await expect(gallery.getByText("coast-mist.jpg")).toBeVisible();
  await gallery.getByRole("button", { name: "移除 coast-mist.jpg" }).click();
  await expect(gallery.getByText("coast-mist.jpg")).toHaveCount(0);
});

for (const slug of BATCH2_SLUGS) {
  for (const theme of ["light", "dark"] as const) {
    test(`${slug} 的详情页在${theme === "light" ? "浅色" : "深色"}主题下没有 axe 违规`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme: theme });
      await page.goto(`/components/${slug}`);

      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(
        violations.map(
          ({ id, help, nodes }) =>
            `${id}: ${help}; ${nodes.map((node) => `${node.target.join(" ")} (${node.failureSummary ?? ""})`).join(" | ")}`,
        ),
      ).toEqual([]);
    });
  }
}
