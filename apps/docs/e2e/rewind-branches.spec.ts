import { expect, test } from "./support/test";

test("rewind-branches 支持回放控制、点击展开详情、重跑回调与生效路径过滤", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/components/rewind-branches");
  const graphs = page.locator('[data-slot="rewind-branches"]');
  await expect(graphs).toHaveCount(6);

  const first = graphs.first();
  await expect(first.getByText("经 2 次回退后通过")).toBeVisible();
  await expect(first.getByText("全部通过")).toBeVisible();
  await expect(first.getByText("200k 上限")).toBeVisible();

  await first.getByRole("button", { name: /检查点 迁移已写入/ }).click();
  await expect(first.getByRole("button", { name: "从此检查点重新运行" })).toBeVisible();
  await first.getByRole("button", { name: "从此检查点重新运行" }).click();
  await expect(
    page.getByText("已请求从分支 attempt-1 的检查点 cp-written 重新分叉执行").first(),
  ).toBeVisible();

  await first.getByRole("button", { name: "播放回放" }).click();
  await expect(first.getByRole("button", { name: "暂停回放" })).toBeVisible();

  const parallel = page.locator('#parallel [data-slot="rewind-branches"]');
  await parallel.getByRole("button", { name: "仅看生效路径" }).click();
  await expect(parallel.getByRole("button", { name: /策略 A/ })).toHaveCount(0);
  await expect(
    parallel.getByRole("button", { name: "策略 B · 覆盖索引，34ms 通过" }),
  ).toBeVisible();
});

test("rewind-branches 在 320px 窄屏下无横向溢出", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 850 });
  await page.goto("/components/rewind-branches");
  const graphs = page.locator('[data-slot="rewind-branches"]');
  expect(
    await graphs.evaluateAll((nodes) => nodes.every((el) => el.scrollWidth <= el.clientWidth + 1)),
  ).toBe(true);
});
