import { test, expect } from "./support/test";
const path = "/components/blocked-on-you#basic";
test("等待审批：稍后保持等待，批准后继续工作且行高不变", async ({ page }) => {
  await page.goto(path);
  const demo = page.locator("#basic");
  const panel = demo.locator("[data-slot=blocked-on-you]");
  await demo.getByRole("button", { name: "暂停回放" }).click();
  const trigger = panel.getByRole("button", { name: /审阅简报/ });
  const height = await panel.evaluate((e) => e.clientHeight);
  await trigger.click();
  await page.getByRole("button", { name: "稍后" }).click();
  await expect(trigger).toBeFocused();
  await trigger.press("Enter");
  await expect(
    page.getByRole("dialog").getByRole("button", { name: "批准", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(panel.getByText("调研助手：整理终稿，工作中", { exact: true })).toBeAttached();
  await trigger.click();
  await expect(page.getByRole("dialog")).toContainText("已答复");
  expect(await panel.evaluate((e) => e.clientHeight)).toBe(height);
});
test("等待审批：窄屏末行详情与时间轴无溢出，减少动态效果时关闭扫光", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 860 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(path);
  const panel = page.locator("#basic [data-slot=blocked-on-you]");
  await expect(panel.locator("[data-slot=blocked-name]").first()).toBeHidden();
  const wait = panel.getByRole("button", { name: /退款/ });
  await wait.press("Space");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("14m");
  const card = await dialog.boundingBox(),
    box = await panel.boundingBox();
  expect(card!.x).toBeGreaterThanOrEqual(box!.x);
  expect(card!.x + card!.width).toBeLessThanOrEqual(box!.x + box!.width + 1);
  await page.keyboard.press("Escape");
  await expect(wait).toBeFocused();
  expect(await panel.evaluate((e) => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(1);
  expect(await panel.evaluate((e) => e.getAnimations({ subtree: true }).length)).toBe(0);
});
