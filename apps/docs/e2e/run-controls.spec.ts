import { expect, test } from "./support/test";

test("run-controls 支持停止、继续、行内纠偏、排队管理与模式/权限切换", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/components/run-controls");
  const cards = page.locator('[data-slot="run-controls"]');
  await expect(cards).toHaveCount(3);

  const first = cards.first();
  await first.getByRole("button", { name: "停止运行 (Esc)" }).click();
  await expect(first.getByRole("button", { name: "继续" })).toBeVisible();

  await first.getByRole("button", { name: "继续" }).click();
  const box = first.getByRole("textbox", { name: "纠偏或排队消息" });
  await box.fill("重点保留西湖冷门路线");
  await first.getByRole("button", { name: "纠偏" }).click();
  await expect(first.getByText("重点保留西湖冷门路线")).toBeVisible();

  await first.getByRole("button", { name: /每次确认/ }).click();
  await first.getByRole("menuitemradio", { name: /完全权限/ }).click();
  await first.getByRole("radio", { name: "对话" }).click();
  await expect(first.getByRole("button", { name: /完全权限/ })).toBeDisabled();
});

test("run-controls 在 320px 窄屏下无横向溢出", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 850 });
  await page.goto("/components/run-controls");
  const cards = page.locator('[data-slot="run-controls"]');
  expect(
    await cards.evaluateAll((nodes) => nodes.every((el) => el.scrollWidth <= el.clientWidth + 1)),
  ).toBe(true);
});
