import { expect, test } from "./support/test";

test("预览结束后可以重播，切换样式会播放新的示例回合", async ({ page }) => {
  await page.goto("/components/turn-celebration");
  const preview = page.getByRole("group", { name: "发布流程预览" }).first();
  const effect = preview.locator('[data-slot="turn-celebration"]');
  await expect(effect).toHaveAttribute("data-playing", "false");
  const textTop = await effect
    .getByRole("list")
    .evaluate((list) => list.getBoundingClientRect().top);
  const starsBottom = await effect
    .locator('[data-slot="turn-celebration-node"]')
    .evaluateAll((nodes) => Math.max(...nodes.map((node) => node.getBoundingClientRect().bottom)));
  expect(starsBottom).toBeGreaterThan(0);
  expect(starsBottom).toBeLessThan(textTop);
  await preview.getByRole("button", { name: "重播" }).click();
  await expect(effect).toHaveAttribute("data-playing", "true");
  await expect(effect.locator('[data-slot="turn-celebration-edge-pulse"]').first()).toBeVisible();
  await preview.getByRole("button", { name: "步骤" }).click();
  await expect(effect).toHaveAttribute("data-playing", "true");
  await expect(effect).toHaveAttribute("data-variant", "steps");
  await expect(effect).toHaveAttribute("data-playing", "false");
  await expect(effect.getByRole("listitem")).toContainText([
    "检查依赖",
    "运行测试",
    "构建产物",
    "发布版本",
  ]);
});

test("窄屏开启减弱动态效果后，两种样式都保留可读的步骤", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/components/turn-celebration");
  const preview = page.getByRole("group", { name: "发布流程预览" }).first();
  const effect = preview.locator('[data-slot="turn-celebration"]');
  for (const name of ["星座", "步骤"]) {
    await preview.getByRole("button", { name }).click();
    await expect(effect).toHaveAttribute("data-playing", "false");
    await expect(effect.getByRole("listitem")).toHaveCount(4);
    expect(await effect.evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0);
    expect(await preview.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  }
});
