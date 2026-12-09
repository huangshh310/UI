/**
 * 文档页与机器可读入口的生产环境行为验证。
 */
import { expect, test } from "./support/test";

test.describe("文档与机器可读的入口", () => {
  test("导航进入文档页，页面给出 CLI 安装方式", async ({ page }) => {
    await page.goto("/");
    await page
      .getByRole("navigation", { name: "主导航" })
      .getByRole("link", { name: "文档" })
      .click();

    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("main")).toContainText("@matt-ui/cli add huangshh310/UI/");
  });

  test("llms.txt 与站点地图列出全部组件、区块、模板及协议规范端点", async ({ request }) => {
    const llmsText = await (await request.get("/llms.txt")).text();
    expect(llmsText).toContain("/components/button");
    expect(llmsText).toContain("/blocks");
    expect(llmsText).toContain("/templates");
    expect(llmsText).toContain("/ai-surface-spec.txt");
    expect(await (await request.get("/ai-surface-spec.txt")).text()).toContain(
      "AI Surface 语义视图协议规范",
    );
    const sitemapText = await (await request.get("/sitemap.xml")).text();
    expect(sitemapText).toContain("/components/button");
    expect(sitemapText).toContain("/blocks");
    expect(sitemapText).toContain("/templates");
  });
});
