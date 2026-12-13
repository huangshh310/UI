import { expect, test } from "./support/test";

test("判断轨迹：阅读进度变化和切换问题时保留行高", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/components/belief-trail");
  const demo = page.locator("#basic");
  const root = demo.locator("[data-slot=belief-trail]");
  await demo.getByRole("button", { name: "SOC 2 声明" }).click();
  const status = root.getByRole("status");
  await expect(status).toHaveText("阅读中 1/6");
  const initial = await root.boundingBox();
  await expect(root.getByText("+22", { exact: true })).toBeVisible();
  await expect(root.getByText("−26", { exact: true })).toBeVisible();
  await expect(root.getByRole("listitem").first()).toHaveAttribute("title", /销售/);
  await expect(status).toHaveText("否 · 91%", { timeout: 10000 });
  expect((await root.boundingBox())!.height).toBe(initial!.height);
  await demo.getByRole("button", { name: "上线日期" }).click();
  await expect(status).toHaveText("阅读中 1/6");
  await expect(root.getByText("−26", { exact: true })).toHaveCount(0);
});

test("判断轨迹：窄屏减少动效，直接呈现结论，链接可聚焦", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 820 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/components/belief-trail");
  const demo = page.locator("#basic");
  const root = demo.locator("[data-slot=belief-trail]");
  await expect(root.getByRole("status")).toHaveText("是 · 88%");
  const link = root.getByRole("link").first();
  await link.focus();
  await expect(link).toBeFocused();
  await demo.getByRole("button", { name: "上线日期" }).click();
  await expect(root.getByRole("status")).toHaveText("待定 · 52%");
  await expect(root.getByText("+14", { exact: true })).toBeHidden();
  expect(await root.evaluate((e) => e.scrollWidth - e.clientWidth)).toBe(0);
  expect(await root.evaluate((e) => e.getAnimations({ subtree: true }).length)).toBe(0);
});
