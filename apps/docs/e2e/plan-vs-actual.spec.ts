import { expect, test } from "./support/test";

test("聚焦布局步骤显示上下游依赖，移出后恢复完整时间轴", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/components/plan-vs-actual#basic");
  const chart = page.locator("#basic [data-slot=plan-vs-actual]");
  const row = chart.getByRole("listitem", { name: /搭建页面布局/ });
  await expect(row).toContainText("1:25");
  await row.focus();
  await expect(chart.locator("[data-slot=plan-dependencies] path").first()).toBeVisible();
  await expect(row).toContainText("$0.47");
  await page.keyboard.press("Tab");
  await expect(chart.getByRole("listitem", { name: /编写测试/ })).toBeFocused();
  await page.locator("#classic [data-slot=plan-vs-actual] li").first().focus();
  await expect(chart.locator("[data-slot=plan-dependencies] path")).toHaveCount(0);
});

test("窄屏收起任务名称，保留计划和实际工期", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 850 });
  await page.goto("/components/plan-vs-actual#classic");
  const chart = page.locator("#classic [data-slot=plan-vs-actual]");
  await expect(chart.getByText("发布说明")).toBeHidden();
  await expect(chart.getByRole("listitem", { name: /整理变更/ })).toHaveAccessibleName(
    /计划耗时 0:30.*已用 0:24/,
  );
  expect(await chart.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
});
