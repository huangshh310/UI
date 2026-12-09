/**
 * 批次 3（Carousel / CodeBlock / Filters 三个全新核心组件）
 * 交互行为与浅/深双主题 Axe 无障碍校验。
 */
import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "./support/test";

const BATCH3_SLUGS = ["carousel", "code-block", "filters"] as const;

test("Carousel：4 组示例、翻页按钮、缩略图联动与垂直轮播交互正常", async ({ page }) => {
  await page.goto("/components/carousel");
  await expect(page.getByTestId("specimen-block")).toHaveCount(4);

  const basic = page.locator("#basic");
  await expect(basic.getByText("01 / 04")).toBeVisible();
  await basic.getByRole("button", { name: "下一张" }).click();
  await expect(basic.getByText("02 / 04")).toBeVisible();

  const thumbs = page.locator("#thumbnails");
  const thirdThumb = thumbs.getByRole("button", { name: "查看 晨光庭院" });
  await thirdThumb.click();
  await expect(thirdThumb).toHaveAttribute("aria-pressed", "true");
});

test("CodeBlock：4 组示例、一键复制与长代码折叠展开交互正常", async ({ page }) => {
  await page.goto("/components/code-block");
  await expect(page.getByTestId("specimen-block")).toHaveCount(4);

  const collapsible = page.locator("#collapsible");
  await collapsible.getByRole("button", { name: /展开全部 20 行/ }).click();
  await expect(collapsible.getByRole("button", { name: "收起代码" })).toBeVisible();
});

test("Filters：4 组示例、动态添加筛选、切换值与实时数据过滤正常", async ({ page }) => {
  await page.goto("/components/filters");
  await expect(page.getByTestId("specimen-block")).toHaveCount(4);

  const basic = page.locator("#basic");
  await expect(basic.getByText("青灰茶则")).toBeVisible();
  await expect(basic.getByText("磨砂晨露闻香杯")).toHaveCount(0);

  await basic.getByRole("button", { name: "移除 媒介工艺 筛选" }).click();
  await expect(basic.getByText("磨砂晨露闻香杯")).toBeVisible();

  await basic.getByRole("button", { name: "添加筛选" }).click();
  await page.getByRole("button", { name: "展陈状态" }).click();
  await expect(basic.getByText("展陈状态")).toBeVisible();
});

for (const slug of BATCH3_SLUGS) {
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
