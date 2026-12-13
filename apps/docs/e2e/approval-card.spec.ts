import { expect, test } from "./support/test";

test("审批卡：快捷键批准后收起为结果行并保留焦点", async ({ page }) => {
  await page.goto("/components/approval-card#basic");
  const card = page.locator("#basic [data-slot=approval-card]");
  const approve = card.getByRole("button", { name: /批准/ });
  await expect(approve).toBeVisible();
  await approve.focus();
  await page.keyboard.press("Control+Enter");
  const row = card.locator("[data-slot=approval-resolved]");
  await expect(row).toContainText("已批准");
  await expect(row).toBeFocused();
  await expect(card.locator("output")).toContainText("已批准：发送活动邮件");
  await expect(approve).toHaveCount(0);
});
test("审批卡：倒计时悬停暂停，窄屏按钮占满整行并隐藏快捷键", async ({ page }) => {
  await page.goto("/components/approval-card#deploy");
  const card = page.locator("#deploy [data-slot=approval-card]");
  const clock = card.locator("text=/剩余 \\d:\\d\\d/");
  await card.getByText("部署到生产环境").hover();
  const before = await clock.textContent();
  await page.waitForTimeout(1600);
  expect(await clock.textContent()).toBe(before);
  await page.mouse.move(0, 0);
  await expect.poll(async () => clock.textContent()).not.toBe(before);
  await page.setViewportSize({ width: 360, height: 820 });
  await expect(card.locator("kbd").first()).toBeHidden();
  const deny = card.getByRole("button", { name: /拒绝/ });
  expect((await clock.boundingBox())!.y).toBeLessThan((await deny.boundingBox())!.y);
  expect(await card.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
});
