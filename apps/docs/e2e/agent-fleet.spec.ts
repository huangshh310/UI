import { expect, test } from "./support/test";

test("Agent Fleet 切换分支、答复、重试及窄屏收起", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto("/components/agent-fleet");
  const panel = page.locator("#basic [data-slot=agent-fleet]");
  const main = panel.getByRole("button", { name: /上线负责人/ });
  const tree = panel.getByRole("tree");
  const writer = tree.getByRole("button", { name: /文案/ });
  await expect(writer).toBeVisible();
  await expect
    .poll(async () => (await writer.boundingBox())!.x - (await main.boundingBox())!.x)
    .toBeGreaterThan(300);
  await writer.press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("button", { name: "批准" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(writer).toBeFocused();
  await writer.getByText("答复").click();
  await dialog.getByRole("button", { name: "批准" }).click();
  await expect(writer).toContainText("已完成");
  await main.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(tree).toHaveAccessibleName(/发布负责人/);
  const build = tree.getByRole("button", { name: /iOS 构建/ });
  await build.click();
  await expect(dialog).toContainText("签名证书");
  await dialog.getByRole("button", { name: "重试" }).click();
  await expect(build).toContainText("运行中");
  await page.setViewportSize({ width: 375, height: 840 });
  await main.click();
  await expect(writer).toBeVisible();
  await expect
    .poll(async () => (await tree.boundingBox())!.y - (await main.boundingBox())!.y)
    .toBeGreaterThanOrEqual(96);
  await writer.click();
  await expect(dialog).toContainText("3/3");
  await page.keyboard.press("Escape");
  expect(await panel.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  await main.click();
  await expect(tree).toHaveCount(0);
});
