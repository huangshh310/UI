import { expect, test } from "./support/test";

test("root-cause-tree 展示 OR/AND 根因路径并支持证据切换、筛选与修复动作", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/components/root-cause-tree");
  const trees = page.locator('[data-slot="root-cause-tree"]');
  await expect(trees).toHaveCount(5);

  const first = trees.first();
  await expect(first.getByText("5 项假设 · 已排除 2 项")).toBeVisible();
  await expect(first.getByText(/折扣值 20 以 amount_off 字段传出/)).toBeVisible();

  await first.getByRole("treeitem", { name: /支付网关报错/ }).click();
  await expect(
    first.getByText(/本次测试周期内全部 14 次网关接口调用均返回 HTTP 200/),
  ).toBeVisible();

  await first.getByRole("treeitem", { name: /按固定金额传参/ }).click();
  await first.getByRole("button", { name: "立即修复" }).click();
  await expect(first.getByText("已推送「按固定金额传参」修复 · 重跑中")).toBeVisible();

  await first.getByRole("button", { name: "隐藏已排除" }).click();
  await expect(first.getByRole("treeitem", { name: /支付网关报错/ })).toHaveCount(0);
});

test("root-cause-tree 在 320px 窄屏自动切换缩进列表且无横向溢出", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 850 });
  await page.goto("/components/root-cause-tree");
  const trees = page.locator('[data-slot="root-cause-tree"]');
  expect(
    await trees.evaluateAll((nodes) => nodes.every((el) => el.scrollWidth <= el.clientWidth + 1)),
  ).toBe(true);
});
