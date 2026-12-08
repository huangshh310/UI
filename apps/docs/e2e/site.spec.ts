/**
 * 展示站的行为规约：从首页进入目录、在目录中查找示例、
 * 在详情页查看预览与源码、复制安装命令，以及使用命令面板。
 */
import type { Page } from "@playwright/test";
import { WEB_COMPONENT_KERNEL_SLUGS } from "../src/registry/framework-support";
import { expect, test } from "./support/test";
const CLI_COMMAND = "pnpm dlx @matt-ui/cli add huangshh310/UI/button";

/** 目录页中的示例卡片 */
const specimens = (page: Page) => page.getByTestId("specimen-card");

test.describe("首页", () => {
  test("主操作进入组件目录", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "浏览组件" }).click();

    await expect(page).toHaveURL(/\/components$/);
    await expect(page.getByRole("heading", { level: 1, name: "组件目录" })).toBeVisible();
  });

  test("首页上的示例是可交互的真实组件", async ({ page }) => {
    await page.goto("/");

    await expect(page.locator('[data-slot="button"]').first()).toBeVisible();
  });

  test("首页呈现 9 张精选画廊卡片，悬浮胶囊页头带有清晰不透明底色", async ({ page }) => {
    await page.goto("/");
    await expect(specimens(page)).toHaveCount(9);

    const navBg = await page
      .getByRole("navigation", { name: "主导航" })
      .evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(navBg).not.toBe("rgba(0, 0, 0, 0)");
  });
});

test.describe("组件目录", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/components");
  });

  test("按分类章节列出全部组件，每张卡片里是实时渲染的代表示例", async ({ page }) => {
    await expect(specimens(page)).toHaveCount(630);
    await expect(page.getByRole("heading", { name: "按钮" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "表单" })).toBeVisible();
    await expect(specimens(page).first().locator('[data-slot="button"]').first()).toBeVisible();
  });

  test("卡片暴露真实框架支持状态", async ({ page }) => {
    await expect(specimens(page).first()).toContainText("6 个框架");

    await page.getByRole("searchbox", { name: "搜索组件" }).fill("Accordion");
    await expect(specimens(page).first()).toContainText("内核过渡");

    await page.getByRole("searchbox", { name: "搜索组件" }).fill("Liquid Ripple Button");
    await expect(specimens(page).first()).toContainText("React");
  });

  test("右侧分类索引可以跳转到对应章节", async ({ page }) => {
    await page.getByRole("link", { name: "表单" }).first().click();
    await expect(page).toHaveURL(/\/components#forms$/);
    await expect(page.getByRole("heading", { name: "表单" })).toBeVisible();
  });

  test("搜索只留下名称或描述匹配的组件", async ({ page }) => {
    await page.getByRole("searchbox", { name: "搜索组件" }).fill("像素矩阵");

    await expect(specimens(page)).toHaveCount(1);
    await expect(specimens(page).first()).toContainText("AiLoadingState");
  });

  test("搜索没有结果时给出提示", async ({ page }) => {
    await page.getByRole("searchbox", { name: "搜索组件" }).fill("不存在的组件");

    await expect(specimens(page)).toHaveCount(0);
    await expect(page.getByText("没有匹配的组件")).toBeVisible();
  });

  test("卡片上的复制按钮复制该组件的 CLI 安装命令", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await specimens(page).first().hover();
    await specimens(page)
      .first()
      .getByRole("button", { name: /复制 Button 的安装命令/ })
      .click();

    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(CLI_COMMAND);
  });

  test("卡片上的名称链接到组件详情页", async ({ page }) => {
    await specimens(page).first().getByRole("link").first().click();

    await expect(page).toHaveURL(/\/components\/button$/);
    await expect(
      page.getByRole("heading", { level: 1, name: "Button", exact: true }),
    ).toBeVisible();
  });
});

for (const slug of WEB_COMPONENT_KERNEL_SLUGS) {
  test(`共享内核详情完整切换：${slug}`, async ({ page }) => {
    await page.goto(`/components/${slug}?framework=web`);
    const main = page.getByTestId("component-main");

    await expect(main.getByTestId("kernel-preview")).toBeVisible();
    await expect(page.getByTestId("install-block")).toContainText(
      "pnpm add @matt-ui/web-components",
    );

    await main.getByRole("tab", { name: "用法" }).click();
    await expect(main.getByRole("tabpanel", { name: "用法" })).toContainText(`matt-${slug}`);

    await main.getByRole("tab", { name: "代码" }).click();
    await expect(main.getByRole("tabpanel", { name: "代码" })).toContainText("export class Matt");
    await expect(page.getByTestId("api-table")).toContainText(`matt-${slug}`);
  });
}

test.describe("组件详情页", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/components/button");
  });

  test("框架选择器按真实支持状态切换或禁用", async ({ page }) => {
    const selector = page.getByRole("navigation", { name: "框架选择" });
    await expect(selector.getByRole("link", { name: "React" })).toHaveAttribute(
      "aria-current",
      "page",
    );

    await selector.getByRole("link", { name: "Web" }).click();
    await expect(page).toHaveURL(/\/components\/button\?framework=web$/);
    await expect(selector.getByRole("link", { name: "Web" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(page.getByTestId("framework-support-note")).toHaveCount(0);

    await page.goto("/components/accordion?framework=web");
    await expect(page.getByTestId("framework-support-note")).toContainText("完整 SSR");
    await expect(page.getByTestId("framework-support-note")).toContainText("视觉 parity");
    await expect(page.getByTestId("framework-support-note")).toContainText("迁移中");

    await page.goto("/components/badge");
    const badgeSelector = page.getByRole("navigation", { name: "框架选择" });
    await expect(badgeSelector.getByRole("link", { name: "Web" })).toHaveCount(0);
    await expect(badgeSelector.getByText("Web", { exact: true })).toHaveCount(0);
    await expect(page.getByTestId("framework-support-note")).toContainText("共享内核尚未实现");
    await expect(page.getByTestId("framework-support-note")).toContainText("canonical React");
  });

  test("Accordion 的 Web 框架详情切换真实用法、安装、源码与 attribute API", async ({ page }) => {
    await page.goto("/components/accordion?framework=web");
    const main = page.getByTestId("component-main");

    await expect(main.locator("matt-accordion-item")).toHaveCount(2);
    const trigger = main.getByRole("button", { name: "如何保证键盘与无障碍一致？" });
    const firstItem = main.locator("matt-accordion-item").first();
    await trigger.click();
    await expect(firstItem).not.toHaveAttribute("open", "");
    await trigger.click();
    await expect(firstItem).toHaveAttribute("open", "");

    await main.getByRole("tab", { name: "用法" }).click();
    await expect(main.getByRole("tabpanel", { name: "用法" })).toContainText("matt-accordion-item");
    await expect(main.getByRole("tabpanel", { name: "用法" })).toContainText(
      "@matt-ui/web-components",
    );

    await main.getByRole("tab", { name: "代码" }).click();
    await expect(main.getByRole("tabpanel", { name: "代码" })).toContainText("MattAccordionItem");
    await expect(main.getByRole("tabpanel", { name: "代码" })).not.toContainText(
      "export const Accordion",
    );

    await expect(page.getByTestId("install-block")).toContainText(
      "pnpm add @matt-ui/web-components",
    );
    const table = page.getByTestId("api-table");
    await expect(table).toContainText("matt-accordion.multiple");
    await expect(table).toContainText("matt-accordion-item.open");
    await expect(table).not.toContainText("AccordionItem[]");

    await expect(page.locator("article > header")).not.toContainText("default / card / separated");
    await main.getByRole("tab", { name: "预览" }).click();
    await expect(page.getByText("Web Components 内核实时预览")).toHaveCount(1);
    const multiple = page.getByRole("region", { name: "多开模式" });
    await expect(multiple.locator('matt-accordion-item[open=""]')).toHaveCount(2);

    await page.setViewportSize({ width: 768, height: 900 });
    const overflow = await table.evaluate((element) => element.scrollWidth - element.clientWidth);
    expect(overflow).toBeLessThanOrEqual(1);
  });

  test("Accordion 按框架生成真实集成形态", async ({ page }) => {
    const cases = [
      ["web", '<script type="module">'],
      ["vue", "<template>"],
      ["svelte", '<script lang="ts">'],
      ["solid", "export const App"],
      ["angular", "CUSTOM_ELEMENTS_SCHEMA"],
    ] as const;

    for (const [framework, expected] of cases) {
      await page.goto(`/components/accordion?framework=${framework}`);
      const main = page.getByTestId("component-main");
      await main.getByRole("tab", { name: "用法" }).click();
      await expect(main.getByRole("tabpanel", { name: "用法" })).toContainText(expected);
    }
  });

  test("交互控件按框架生成真实事件绑定，Solid JSX 使用合法 void elements", async ({ page }) => {
    const cases = [
      ["vue", '@change="onChange"'],
      ["svelte", "onchange={onChange}"],
      ["solid", "onChange={onChange}"],
      ["angular", '(change)="onChange($event)"'],
    ] as const;

    for (const [framework, expected] of cases) {
      await page.goto(`/components/switch?framework=${framework}`);
      const main = page.getByTestId("component-main");
      await main.getByRole("tab", { name: "用法" }).click();
      const usage = main.getByRole("tabpanel", { name: "用法" });
      await expect(usage).toContainText(expected);
      await expect(usage).toContainText("onChange");
      await expect(usage).toContainText("detail.checked");
    }

    await page.goto("/components/switch?framework=web");
    const main = page.getByTestId("component-main");
    await main.getByRole("tab", { name: "用法" }).click();
    await expect(main.getByRole("tabpanel", { name: "用法" })).toContainText(
      'addEventListener("change", onChange)',
    );

    await page.goto("/components/input?framework=solid");
    await main.getByRole("tab", { name: "用法" }).click();
    await expect(main.getByRole("tabpanel", { name: "用法" })).toContainText(
      '<input type="email" placeholder="you@example.com" aria-label="邮箱" />',
    );
  });

  test("主面板默认显示预览，「用法」是最小示例，「代码」是组件的完整源码", async ({ page }) => {
    const main = page.getByTestId("component-main");
    await expect(main.locator('[data-slot="button"]').first()).toBeVisible();

    await main.getByRole("tab", { name: "用法" }).click();
    await expect(main.getByRole("tabpanel", { name: "用法" })).toContainText(
      'from "@/components/ui/button"',
    );

    await main.getByRole("tab", { name: "代码" }).click();
    await expect(main.getByRole("tabpanel", { name: "代码" })).toContainText("export const Button");
  });

  test("每个示例可以在预览与它自己的源码之间切换", async ({ page }) => {
    const block = page.getByTestId("specimen-block").first();
    await expect(block.locator('[data-slot="button"]').first()).toBeVisible();

    await block.getByRole("tab", { name: "代码" }).click();

    await expect(block.getByRole("tabpanel", { name: "代码" })).toContainText(
      'from "@/components/ui/button"',
    );
    await expect(block.locator('[data-slot="button"]')).toHaveCount(0);
  });

  test("API 表格列出 Button 的属性", async ({ page }) => {
    const table = page.getByRole("table");

    for (const prop of ["variant", "size", "loading", "type"]) {
      await expect(table.getByRole("cell", { name: prop, exact: true })).toBeVisible();
    }
  });

  test("安装：CLI 页签可复制命令，「手动」页签列出需要的依赖", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    const install = page.getByTestId("install-block");

    await install.getByRole("button", { name: "复制安装命令" }).click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(CLI_COMMAND);

    await install.getByRole("tab", { name: "手动" }).click();
    // 切换时旧面板会在退场动画期间短暂保留，按名称定位新面板
    await expect(install.getByRole("tabpanel", { name: "手动" })).toContainText(
      "class-variance-authority",
    );
  });

  test("「复制提示词」把给 AI 助手的安装说明写入剪贴板", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.getByRole("button", { name: "复制提示词" }).click();

    const prompt = await page.evaluate(() => navigator.clipboard.readText());
    expect(prompt).toContain(CLI_COMMAND);
    expect(prompt).toContain("Button");
  });

  test("加载状态示例：点击后进入加载中，期间再次点击不会重复触发", async ({ page }) => {
    const block = page.locator("#loading");
    const button = block.getByRole("button", { name: /保存/ });

    await button.click();
    await expect(button).toHaveAttribute("aria-busy", "true");
    await button.click({ force: true });

    await expect(block.getByTestId("save-count")).toHaveText("1");
  });

  test("侧边栏独立滚动，切换组件时保持侧边栏滚动位置不回顶", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/components/draw-checkbox");

    const sidebar = page.getByRole("navigation", { name: "组件导航" });
    await expect(sidebar).toBeVisible();
    expect(await sidebar.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);

    // 侧边栏已滚动至表单分组附近，点击相邻组件并验证切换后侧边栏不跳回顶部
    const stretchLink = sidebar.getByRole("link", { name: "Stretch Switch" });
    await stretchLink.scrollIntoViewIfNeeded();
    const beforeScrollTop = await sidebar.evaluate((el) => el.scrollTop);
    expect(beforeScrollTop).toBeGreaterThan(200);

    await stretchLink.click();
    await expect(page).toHaveURL(/\/components\/stretch-switch$/);
    await expect(
      page.getByRole("heading", { level: 1, name: "Stretch Switch", exact: true }),
    ).toBeVisible();

    const afterScrollTop = await sidebar.evaluate((el) => el.scrollTop);
    expect(afterScrollTop).toBe(beforeScrollTop);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });
});

test.describe("命令面板", () => {
  test("快捷键打开，输入后回车跳转到匹配的组件", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("ControlOrMeta+k");
    const dialog = page.getByRole("dialog", { name: "搜索" });
    await expect(dialog).toBeVisible();

    await page.keyboard.type("butt");
    await expect(dialog.getByRole("option").first()).toContainText("Button");
    await page.keyboard.press("Enter");

    await expect(page).toHaveURL(/\/components\/button$/);
    await expect(dialog).toBeHidden();
  });

  test("方向键在结果之间移动，Escape 关闭并把焦点还给触发按钮", async ({ page }) => {
    await page.goto("/");
    const trigger = page.getByRole("button", { name: "打开搜索" });
    await trigger.click();
    const input = page.getByRole("combobox", { name: "搜索" });
    await expect(input).toBeFocused();

    const first = await input.getAttribute("aria-activedescendant");
    await page.keyboard.press("ArrowDown");
    expect(await input.getAttribute("aria-activedescendant")).not.toBe(first);

    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog", { name: "搜索" })).toBeHidden();
    await expect(trigger).toBeFocused();
  });
});
