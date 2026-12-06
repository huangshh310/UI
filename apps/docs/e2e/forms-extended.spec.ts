/**
 * 后续表单组件在真实浏览器中的行为规约。
 */
import { expect, test } from "./support/test";

test("SearchField：隐藏原生搜索清除按钮，只保留一个可访问清空按钮", async ({ page }) => {
  await page.goto("/components/search-field");
  const main = page.getByTestId("component-main");
  const input = main.getByRole("searchbox", { name: "组件关键词" });

  await expect(input).toHaveValue("button");
  const cancelButtonRules = await input.evaluate(() =>
    Array.from(document.styleSheets)
      .flatMap((sheet) => {
        try {
          return Array.from(sheet.cssRules).map((rule) => rule.cssText);
        } catch {
          return [];
        }
      })
      .filter((rule) => rule.includes("::-webkit-search-cancel-button")),
  );
  expect(cancelButtonRules.some((rule) => /display\s*:\s*none/.test(rule))).toBe(true);
  expect(cancelButtonRules.some((rule) => /appearance\s*:\s*none/.test(rule))).toBe(true);
  await expect(main.getByRole("button", { name: "清空搜索" })).toHaveCount(1);

  await main.getByRole("button", { name: "清空搜索" }).click();
  await expect(input).toHaveValue("");
});

test("Toggle：点击后的选中态有清晰可见的轮廓反馈", async ({ page }) => {
  await page.goto("/components/toggle");
  const control = page.getByTestId("component-main").getByRole("button", { name: "固定到侧栏" });

  await expect(control).toHaveAttribute("aria-pressed", "true");
  await expect
    .poll(() => control.evaluate((element) => getComputedStyle(element).boxShadow))
    .not.toBe("none");

  await control.click();
  await expect(control).toHaveAttribute("aria-pressed", "false");
  await expect
    .poll(() => control.evaluate((element) => getComputedStyle(element).boxShadow))
    .toBe("none");

  await control.click();
  await expect(control).toHaveAttribute("aria-pressed", "true");
  await expect
    .poll(() => control.evaluate((element) => getComputedStyle(element).boxShadow))
    .not.toBe("none");
});

test("ToggleGroup：点击切换后新选中项有清晰可见的轮廓反馈", async ({ page }) => {
  await page.goto("/components/toggle-group");
  const main = page.getByTestId("component-main");
  const left = main.getByRole("button", { name: "左对齐" });
  const center = main.getByRole("button", { name: "居中" });

  await center.click();
  await expect(center).toHaveAttribute("aria-pressed", "true");
  await expect(left).toHaveAttribute("aria-pressed", "false");
  await expect
    .poll(() => center.evaluate((element) => getComputedStyle(element).boxShadow))
    .not.toBe("none");
  await expect
    .poll(() => left.evaluate((element) => getComputedStyle(element).boxShadow))
    .toBe("none");
});
