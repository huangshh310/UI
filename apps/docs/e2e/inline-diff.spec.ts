import { expect, test } from "./support/test";

test("预分段建议和外部草稿独立审阅，重置后可从原文继续", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/components/inline-diff#segments");
  const classic = page.locator("#segments [data-slot=inline-diff]");
  await classic.getByRole("button", { name: "全部采纳" }).click();
  await expect(classic.locator("p")).toHaveText(
    "本周五，数据服务将暂停十分钟。请在维护前保存报表，以免丢失未提交的修改。",
  );
  const controls = page.locator("#controls");
  const draft = controls.locator("output").filter({ hasText: "当前草稿" });
  await controls.getByRole("button", { name: "采纳首条" }).click();
  await expect(draft).toContainText("周五上午");
  await expect(draft).toContainText("二楼");
  await controls.getByRole("button", { name: "恢复原稿" }).click();
  await expect(draft).toContainText("周四下午");
  await expect(classic.getByRole("button", { name: "撤销" })).toBeVisible();
});

test("行内审阅用键盘跳转、拒绝和撤销，完成后保留已选文本", async ({ page }) => {
  await page.goto("/components/inline-diff#basic");
  const card = page.locator("#basic [data-slot=inline-diff]");
  const first = card.getByRole("button", { name: /第 1 条建议/ });
  await first.focus();
  await page.keyboard.press("n");
  await expect(card.getByRole("button", { name: /第 2 条建议/ })).toBeFocused();
  await card.getByRole("button", { name: "全部采纳" }).click();
  await expect(card.getByRole("button", { name: "撤销" })).toBeFocused();
  await expect(card.getByText("已审阅全部修改", { exact: true })).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(card.getByRole("button", { name: /第 2 条建议/ })).toBeFocused();
  await expect(first).toHaveCount(0);
});

test("窄屏可点击跨行建议，工具栏和浮层保持在卡片内", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/components/inline-diff#basic");
  const card = page.locator("#basic [data-slot=inline-diff]");
  await card.getByRole("button", { name: /第 1 条建议/ }).click();
  const popover = card.locator("[data-slot=inline-diff-actions]");
  await expect(popover).toBeVisible();
  const rect = (await card.boundingBox())!;
  const popup = (await popover.boundingBox())!;
  expect(popup.x).toBeGreaterThanOrEqual(rect.x);
  expect(popup.x + popup.width).toBeLessThanOrEqual(rect.x + rect.width);
  expect(await card.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  await popover.getByRole("button", { name: "采纳" }).click();
  await expect(card.getByRole("button", { name: /第 1 条建议/ })).toHaveCount(0);
});
