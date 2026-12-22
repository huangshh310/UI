/**
 * 区块目录（/blocks）与页面模板（/templates）工作台卡片端到端验证。
 */
import { expect, test } from "./support/test";

/**
 * 详情页文章头部的定位器：SPA 导航过渡期间旧目录页的 workbench-card 文章会在 DOM 中短暂残留，
 * 宽泛的 article > header 会同时匹配卡片头违反 strict mode，因此排除目录卡片。
 */
const DETAIL_HEADER = 'article:not([data-testid="workbench-card"]) > header';

test.describe("区块与页面模板", () => {
  test("区块目录以工作台卡片展示，支持分类筛选、视口切换、代码切换与 CLI 复制", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/blocks");

    await expect(page.getByRole("heading", { level: 1, name: "区块目录" })).toBeVisible();
    await expect(page.getByText("486 / 486 个区块")).toBeVisible();
    const cards = page.getByTestId("workbench-card");

    // 分类筛选：只看核心组合（7 个官方组合区块）
    await page.getByRole("button", { name: /核心组合/ }).click();
    await expect(cards).toHaveCount(7);

    const firstCard = cards.first();
    // 桌面 / 平板 / 移动视口切换
    const tabletBtn = firstCard.getByRole("button", { name: "平板 768px" });
    await tabletBtn.click();
    await expect(tabletBtn).toHaveAttribute("aria-pressed", "true");

    // 预览 / 代码切换
    await firstCard.getByRole("button", { name: "代码", exact: true }).click();
    await expect(firstCard.locator("pre code")).toContainText("@/components/ui/");
    await firstCard.getByRole("button", { name: "预览", exact: true }).click();

    // CLI 胶囊复制
    await firstCard.getByRole("button", { name: /复制 @matt-ui\/.* 安装命令/ }).click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
      "pnpm dlx @matt-ui/cli add huangshh310/UI/",
    );

    // 切换到商业与营销分类查看该分类全量 47 个区块
    await page.getByRole("button", { name: /商业与营销/ }).click();
    await expect(cards).toHaveCount(47);
  });

  test("页面模板目录展示 72 套整页模板并支持领域筛选、视口与源码切换", async ({ page }) => {
    await page.goto("/templates");
    await expect(page.getByRole("heading", { level: 1, name: "页面模板" })).toBeVisible();
    const cards = page.getByTestId("workbench-card");
    await expect(cards).toHaveCount(72);

    // 领域筛选：应用外壳（4 套）
    await page.getByRole("button", { name: /应用外壳/ }).click();
    await expect(cards).toHaveCount(4);

    const firstCard = cards.first();
    await firstCard.getByRole("button", { name: "移动 390px" }).click();
    await expect(firstCard.getByRole("button", { name: "移动 390px" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await firstCard.getByRole("button", { name: "代码", exact: true }).click();
    await expect(firstCard.locator("pre code")).toContainText("@/components/ui/");

    // 进入模板详情页时，顶栏应继续高亮「模板」并展示对应面包屑
    await firstCard.getByRole("link", { name: /查看 .* 详情/ }).click();
    const mainNav = page.getByRole("navigation", { name: "主导航" });
    await expect(mainNav.getByRole("link", { name: "模板" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(page.locator(DETAIL_HEADER)).toContainText("模板");
    await expect(page.locator(DETAIL_HEADER)).toContainText("整页模板");
  });

  test("进入区块详情页时顶栏高亮「区块」并展示对应层级侧边栏", async ({ page }) => {
    await page.goto("/components/pricing-block");
    const mainNav = page.getByRole("navigation", { name: "主导航" });
    await expect(mainNav.getByRole("link", { name: "区块" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(page.locator(DETAIL_HEADER)).toContainText("核心组合");
  });
});
