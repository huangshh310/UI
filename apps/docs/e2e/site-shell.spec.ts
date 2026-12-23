/**
 * 展示站外壳行为规约：主题、响应式、减少动态效果与关键页面的可访问性。
 */
import { AxeBuilder } from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, test } from "./support/test";
import { waitForEntranceAnimations } from "./support/animations";

/** 目录页中的示例卡片 */
const specimens = (page: Page) => page.getByTestId("specimen-card");

test.describe("主题", () => {
  test("没有选择过主题时跟随系统的深浅色偏好", async ({ browser }) => {
    for (const scheme of ["dark", "light"] as const) {
      const context = await browser.newContext({ colorScheme: scheme });
      const page = await context.newPage();
      await page.goto("/");

      await expect(page.locator("html")).toHaveAttribute("data-theme", scheme);
      await context.close();
    }
  });

  test("手动切换后以用户的选择为准，刷新页面仍保持", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    const html = page.locator("html");
    await expect(html).toHaveAttribute("data-theme", "light");

    await page.getByRole("button", { name: "切换主题" }).click();
    await expect(html).toHaveAttribute("data-theme", "dark");

    await page.reload();
    await expect(html).toHaveAttribute("data-theme", "dark");
  });
});

test.describe("窄屏", () => {
  test.use({ viewport: { width: 390, height: 800 } });

  test("页头导航与目录分类胶囊保持单行，页面没有横向溢出", async ({ page }) => {
    await page.goto("/components");
    const links = page.getByRole("navigation", { name: "主导航" }).getByRole("link");

    for (const link of await links.all()) {
      // 单行文字的链接高度不会超过 40px；换行后会明显更高
      expect((await link.boundingBox())!.height).toBeLessThan(40);
    }

    const categoryNav = page.getByRole("navigation", { name: "组件分类" });
    expect((await categoryNav.boundingBox())!.height).toBeLessThanOrEqual(44);
    for (const link of await categoryNav.getByRole("link").all()) {
      expect((await link.boundingBox())!.height).toBeLessThan(40);
    }

    // 窄屏下分类胶囊溢出时展示向右滚动按钮，点击后可向右滚动
    const nextButton = page.getByRole("button", { name: "向右滚动分类" });
    await expect(nextButton).toBeVisible();
    await nextButton.click();
    await expect.poll(() => categoryNav.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);

    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);
  });

  test("区块目录与模板页在窄屏下不出现横向溢出且提供顶部导航抽屉", async ({ page }) => {
    await page.goto("/blocks");
    const openBlockNav = page.getByRole("button", { name: "打开区块导航" });
    await expect(openBlockNav).toBeVisible();
    await openBlockNav.click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.getByRole("button", { name: "关闭导航" }).click();
    await expect(page.getByRole("dialog")).toBeHidden();

    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);

    await page.goto("/templates");
    await expect(page.getByRole("button", { name: "打开模板导航" })).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);
  });
});

test.describe("中等宽度屏幕", () => {
  test.use({ viewport: { width: 1000, height: 800 } });

  test("目录分类胶囊保持单行且不折行挤压", async ({ page }) => {
    await page.goto("/components");
    const categoryNav = page.getByRole("navigation", { name: "组件分类" });

    expect((await categoryNav.boundingBox())!.height).toBeLessThanOrEqual(44);
    for (const link of await categoryNav.getByRole("link").all()) {
      expect((await link.boundingBox())!.height).toBeLessThan(40);
    }
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);

    await page.goto("/blocks");
    await expect(page.getByRole("button", { name: "打开区块导航" })).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);
  });
});

test.describe("减少动态效果", () => {
  test("入场动效被关闭，内容立即可见", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/components");

    expect(
      await specimens(page)
        .first()
        .evaluate((el) => getComputedStyle(el).animationName),
    ).toBe("none");
  });
});

test.describe("返回顶部", () => {
  test("长页面向下滚动后浮现返回顶部按钮，点击回到顶部并自动收起", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/components");

    const button = page.getByRole("button", { name: "返回顶部" });
    await expect(button).toHaveCount(0);

    await page.evaluate(() => window.scrollTo(0, 1200));
    await expect(button).toBeVisible();

    await button.click();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    await expect(button).toHaveCount(0);
  });
});

test.describe("可访问性", () => {
  for (const path of [
    "/",
    "/components",
    "/blocks",
    "/templates",
    "/design-system",
    "/components/button",
    "/docs",
  ]) {
    for (const theme of ["dark", "light"] as const) {
      test(`${path} 在${theme === "dark" ? "深色" : "浅色"}主题下没有 axe 违规`, async ({
        page,
      }) => {
        await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
        await page.goto(path);
        await page.evaluate((value) => {
          document.documentElement.dataset.theme = value;
        }, theme);
        await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
        // 等入场动效结束：淡入过程中的半透明文字会被误判为对比度不足
        await waitForEntranceAnimations(page);

        const { violations } = await new AxeBuilder({ page }).analyze();

        expect(
          violations.map(
            ({ id, help, nodes }) =>
              `${id}: ${help}; ${nodes.map((node) => node.target.join(" ")).join("; ")}`,
          ),
        ).toEqual([]);
      });
    }
  }
});
