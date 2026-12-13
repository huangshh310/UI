import { expect, test } from "./support/test";

test("并行检查可筛选并打开详情，窄屏保留严重性和标题", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 950 });
  await page.goto("/components/agent-findings");
  const app = page.locator("#basic [data-slot=agent-findings]");
  const feed = app.getByRole("list", { name: "最新发现" });
  await expect(feed.getByRole("button")).toHaveCount(4);
  await expect(app.getByText("64/64 项检查")).toBeVisible();
  const ledger = app.getByRole("button", { name: /^账务核对/, pressed: false });
  expect((await ledger.locator("[data-finding-progress]").boundingBox())?.width).toBeGreaterThan(
    100,
  );
  await ledger.click();
  await expect(feed.getByRole("button")).toHaveCount(2);
  const entry = feed.getByRole("button", { name: /严重.*退款金额超过订单实付金额/ });
  await expect(entry.getByText("refund.ts:142")).toBeVisible();
  await page.setViewportSize({ width: 375, height: 812 });
  await expect(entry.getByText("refund.ts:142")).toBeHidden();
  await expect(entry.getByText("退款金额超过订单实付金额")).toBeVisible();
  await entry.press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("refund.ts:142");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await app.getByRole("button", { name: /清除筛选/ }).click();
  await expect(feed.getByRole("button")).toHaveCount(4);
  expect(await app.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
});
