import { expect, test } from "./support/test";

test("暂停发布后可用键盘检查汇合条件，关闭详情后焦点返回步骤", async ({ page }) => {
  await page.goto("/components/petri-net#basic");
  const net = page.locator("#basic [data-slot=petri-net]");
  await net.getByRole("button", { name: "暂停" }).click();
  const join = net.getByRole("button", { name: /集成测试/ });
  await join.press("Enter");
  const detail = page.getByRole("dialog");
  await expect(detail).toContainText("接口就绪");
  await expect(detail).toContainText("界面就绪");
  await expect(detail).toContainText("测试通过");
  await page.keyboard.press("Escape");
  await expect(join).toBeFocused();
  await net.getByRole("button", { name: "继续" }).click();
  await net.getByRole("button", { name: "重置" }).click();
  await expect(net.getByText(/0\s*\/\s*6/)).toBeVisible();
});

test("窄屏手动审批后令牌抵达终点，重新开始可再次审批", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 850 });
  await page.goto("/components/petri-net#classic");
  const net = page.locator("#classic [data-slot=petri-net]");
  const approve = net.getByRole("button", { name: /确认上线/ });
  await approve.click();
  await page.getByRole("button", { name: "批准", exact: true }).click();
  await expect(net.locator('[title*="已上线"][title*="1"]')).toBeVisible();
  await net.getByRole("button", { name: "重置" }).click();
  await approve.click();
  await expect(page.getByRole("button", { name: "批准", exact: true })).toBeEnabled();
  expect(await net.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
});
