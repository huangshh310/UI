import { expect, test } from "./support/test";

test("智能体收发室展示连线分拣、详情弹窗与窄屏重排", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto("/components/agent-mailroom");
  const panel = page.locator("#basic [data-slot=agent-mailroom]");
  await expect(panel.getByText("分拣助手", { exact: true })).toBeVisible();
  await expect(panel.getByText("账单", { exact: true })).toBeVisible();
  await expect(panel.getByText("支持", { exact: true })).toBeVisible();
  await expect(panel.getByText("销售", { exact: true })).toBeVisible();

  const card = panel.getByRole("button", { name: /三月订阅账单重复扣款/ });
  await card.click();
  const dialog = panel.getByRole("dialog", { name: "三月订阅账单重复扣款" });
  await expect(dialog).toContainText("退回多扣的一笔");
  await expect(dialog).toContainText("退款处理");
  await expect(dialog).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(panel.getByRole("dialog")).toHaveCount(0);
  await expect(card).toBeFocused();

  await page.setViewportSize({ width: 375, height: 880 });
  const dispatcherBox = (await panel.locator("[data-mr-dispatcher]").boundingBox())!;
  const inboxBox = (await panel.locator("[data-mr-inbox]").boundingBox())!;
  expect(dispatcherBox.y).toBeLessThan(inboxBox.y);
  expect(await panel.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
});
