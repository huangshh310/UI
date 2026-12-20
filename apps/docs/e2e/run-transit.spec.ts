import { expect, test } from "./support/test";

test("run-transit 展示迁移起止点、进度条并支持动作回调与状态切换", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/components/run-transit");
  const cards = page.locator('[data-slot="run-transit"]');
  await expect(cards).toHaveCount(3);

  const first = cards.first();
  await expect(first.getByText("Postgres")).toBeVisible();
  await expect(first.getByText("Supabase")).toBeVisible();
  await expect(first.getByRole("progressbar")).toBeVisible();
  await first.getByRole("button", { name: "查看" }).click();
  await expect(page.getByText(/正在查看迁移任务日志/).first()).toBeVisible();

  const classic = cards.nth(2);
  await classic.getByRole("button", { name: "切换状态" }).click();
  await expect(classic.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
});

test("run-transit 在 320px 窄屏下无横向溢出", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 850 });
  await page.goto("/components/run-transit");
  const cards = page.locator('[data-slot="run-transit"]');
  expect(
    await cards.evaluateAll((nodes) => nodes.every((el) => el.scrollWidth <= el.clientWidth + 1)),
  ).toBe(true);
});
