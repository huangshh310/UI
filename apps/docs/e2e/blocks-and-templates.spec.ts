/**
 * 区块目录（/blocks）与页面模板（/templates）左侧分类导航 + 单条目工作台端到端验证。
 */
import { expect, test } from "./support/test";

const DETAIL_HEADER = 'article:not([data-testid="workbench-card"]) > header';
const CARD_TITLE = '[data-testid="workbench-card"] > header h2';

test.describe("区块与页面模板", () => {
  test("区块目录采用左侧分类导航与右侧单条目工作台，支持折叠、URL 同步、视口、局部主题、代码与 CLI 复制", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/blocks");

    await expect(page.getByRole("heading", { level: 1, name: "区块目录" })).toBeVisible();
    const sidebar = page.getByRole("navigation", { name: "区块导航" });
    await expect(sidebar).toBeVisible();
    await expect(sidebar.getByText("486 个区块")).toBeVisible();

    const cards = page.getByTestId("workbench-card");
    await expect(cards).toHaveCount(1);

    const featuredToggle = sidebar.getByRole("button", { name: /核心组合/ });
    const commerceToggle = sidebar.getByRole("button", { name: /商业与营销/ });
    await expect(featuredToggle).toHaveAttribute("aria-expanded", "true");
    await expect(commerceToggle).toHaveAttribute("aria-expanded", "false");
    await expect(commerceToggle).toContainText("47");

    await commerceToggle.click();
    await expect(commerceToggle).toHaveAttribute("aria-expanded", "true");
    const blockSearchBox = await sidebar.getByRole("searchbox", { name: "搜索区块" }).boundingBox();
    expect(blockSearchBox?.height ?? 0).toBeGreaterThanOrEqual(34);
    const commerceFirst = sidebar.locator("ul").nth(1).getByRole("link").first();
    const chosenName = (await commerceFirst.textContent())?.trim() ?? "";
    await commerceFirst.click();
    await expect(page).toHaveURL(/\/blocks\?item=/);
    await expect(page.locator(CARD_TITLE)).toContainText(chosenName);

    const card = cards.first();
    const tabletBtn = card.getByRole("button", { name: "平板 768px" });
    await tabletBtn.click();
    await expect(tabletBtn).toHaveAttribute("aria-pressed", "true");

    const darkStageBtn = card.getByRole("button", { name: "深色预览" });
    await darkStageBtn.click();
    await expect(darkStageBtn).toHaveAttribute("aria-pressed", "true");

    await card.getByRole("button", { name: "代码", exact: true }).click();
    await expect(card.locator("pre code")).toContainText("@/components/ui/");
    await card.getByRole("button", { name: "预览", exact: true }).click();

    await card.getByRole("button", { name: /复制 @matt-ui\/.* 安装命令/ }).click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
      "pnpm dlx @matt-ui/cli add huangshh310/UI/",
    );

    await page.goto("/blocks?item=pricing-block");
    await expect(cards).toHaveCount(1);
    await expect(page.locator(CARD_TITLE)).toContainText("Pricing Block");
  });

  test("页面模板采用 8 领域分类导航与单条目全屏工作台，支持视口、全屏、源码与详情跳转", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/templates");
    await expect(page.getByRole("heading", { level: 1, name: "页面模板" })).toBeVisible();

    const sidebar = page.getByRole("navigation", { name: "模板导航" });
    await expect(sidebar).toBeVisible();
    await expect(sidebar.getByText("72 套模板")).toBeVisible();
    await expect(sidebar.getByRole("button", { name: /应用外壳/ })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    await expect(sidebar.getByRole("button", { name: /智能体运维/ })).toHaveAttribute(
      "aria-expanded",
      "false",
    );

    const cards = page.getByTestId("workbench-card");
    await expect(cards).toHaveCount(1);
    const card = cards.first();
    await expect(page.locator(CARD_TITLE)).toContainText("App Shell Flat");

    await sidebar.getByRole("button", { name: /工作区与工具/ }).click();
    await sidebar.getByRole("link", { name: "CRM", exact: true }).click();
    await expect(page).toHaveURL(/\/templates\?item=crm-screen$/);
    await expect(page.locator(CARD_TITLE)).toContainText("CRM");

    await sidebar.getByRole("link", { name: "App Shell Flat", exact: true }).click();
    await expect(page).toHaveURL(/\/templates\?item=app-shell-flat$/);

    await card.getByRole("button", { name: "移动 390px" }).click();
    await expect(card.getByRole("button", { name: "移动 390px" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    await card.getByRole("button", { name: "全屏预览" }).click();
    const fullscreenDialog = page.getByRole("dialog", { name: "全屏预览" });
    await expect(fullscreenDialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(fullscreenDialog).toBeHidden();

    await card.getByRole("button", { name: "代码", exact: true }).click();
    await expect(card.locator("pre code")).toContainText("@/components/ui/");

    await card.getByRole("link", { name: /查看 .* 详情/ }).click();
    const mainNav = page.getByRole("navigation", { name: "主导航" });
    await expect(mainNav.getByRole("link", { name: "模板" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(page.locator(DETAIL_HEADER)).toContainText("模板");
    await expect(page.locator(DETAIL_HEADER)).toContainText("应用外壳");

    const detailSidebar = page.getByRole("navigation", { name: "组件导航" });
    await expect(detailSidebar.getByRole("button", { name: /应用外壳/ })).toBeVisible();
    await expect(detailSidebar.getByRole("button", { name: /智能体运维/ })).toBeVisible();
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

  test("移动端在区块、模板与详情页提供顶部导航抽屉并支持检索切换", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });

    await page.goto("/blocks");
    await page.getByRole("button", { name: "打开区块导航" }).click();
    const blockDialog = page.getByRole("dialog");
    await expect(blockDialog).toBeVisible();
    await blockDialog.getByRole("searchbox", { name: "搜索区块" }).fill("Pricing Block");
    await blockDialog.getByRole("link", { name: "Pricing Block", exact: true }).click();
    await expect(blockDialog).toBeHidden();
    await expect(page.locator(CARD_TITLE)).toContainText("Pricing Block");

    await page.goto("/templates");
    await page.getByRole("button", { name: "打开模板导航" }).click();
    const templateDialog = page.getByRole("dialog");
    await expect(templateDialog).toBeVisible();
    await templateDialog.getByRole("link", { name: "App Shell Floating", exact: true }).click();
    await expect(templateDialog).toBeHidden();
    await expect(page.locator(CARD_TITLE)).toContainText("App Shell Floating");

    await page.goto("/components/button");
    await page.getByRole("button", { name: "打开组件导航" }).click();
    const detailDialog = page.getByRole("dialog");
    await expect(detailDialog).toBeVisible();
    await detailDialog.getByRole("searchbox", { name: "筛选导航列表" }).fill("Badge");
    await detailDialog.getByRole("link", { name: "Badge", exact: true }).click();
    await expect(page).toHaveURL(/\/components\/badge$/);
    await expect(detailDialog).toBeHidden();
  });
});
