import { test, expect } from "./support/test";
const url = "/components/collaboration-stream";
test("协作流可查看文件、回到原消息并发送带有提及的消息", async ({ page }) => {
  await page.goto(url);
  const stream = page.locator("[data-slot=collaboration-stream]").first();
  const log = stream.getByRole("log");
  const file = log.getByRole("button", { name: /pricing-table.csv/ }).first();
  await file.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(file).toBeFocused();
  const quote = log.getByRole("button", { name: /查看原消息/ }).first();
  await quote.click();
  await expect(log.locator("[data-slot=stream-message]").nth(1)).toBeFocused();
  const field = stream.locator("textarea");
  await field.fill("@研究");
  await page.keyboard.press("Enter");
  await expect(field).toHaveValue(/@研究员/);
  await page.keyboard.insertText("核对价格");
  await page.keyboard.press("Enter");
  await expect(log.getByText(/核对价格/).last()).toBeVisible();
  await expect(field).toHaveValue("");
});
test("窄屏键盘筛选、展开详情和文件换行不引发横向滚动", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 860 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const stream = page.locator("[data-slot=collaboration-stream]").first();
  const tabs = stream.getByRole("toolbar").getByRole("button");
  await tabs.first().press("End");
  await expect(tabs.last()).toBeFocused();
  await page.keyboard.press("Escape");
  const row = stream.locator("[data-slot=stream-message]").nth(3);
  await row.press("Enter");
  await expect(stream.getByText("41.2k")).toBeVisible();
  expect(
    await stream.getByRole("log").evaluate((el) => el.scrollWidth - el.clientWidth),
  ).toBeLessThanOrEqual(1);
  await page.keyboard.press("Escape");
  await expect(stream.getByText("41.2k")).toBeHidden();
});
