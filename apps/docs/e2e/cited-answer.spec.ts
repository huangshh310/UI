import { test, expect } from "./support/test";

test("引用编号仅定位原句，来源标签联动全部引句，复制后可继续追问", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/components/cited-answer");
  const card = page.locator("[data-slot=cited-answer]").first();
  const segment = card.locator("[data-slot=cited-answer-segment][data-highlighted]");
  const chip = card.locator("[data-slot=cited-answer-chip]").first();
  await card.locator("[data-slot=cited-answer-marker]").first().hover();
  await expect(segment).toHaveCount(1);
  await chip.hover();
  await expect(segment).toHaveCount(3);
  await chip.click();
  const quote = card.locator("blockquote");
  await expect(quote.locator("mark").first()).toHaveText("复用于后续请求");
  await card.getByRole("button", { name: "复制引文" }).click();
  await expect(card.getByRole("status")).toHaveText("已复制引文");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(await quote.textContent());
  await page.keyboard.press("Escape");
  await expect(chip).toBeFocused();
  await card.getByRole("button", { name: "继续追问" }).click();
  await expect(card.getByText("如何判断网页加载变快是不是缓存的功劳？")).toBeVisible();
});
test("窄屏的默认引文可在当前页打开并关闭", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/components/cited-answer");
  const card = page
    .locator("[data-slot=cited-answer]")
    .filter({ has: page.getByRole("button", { name: "打开来源" }) });
  await card.getByRole("button", { name: "打开来源" }).click();
  const reading = page.getByRole("region", { name: "延伸阅读" });
  await expect(reading).toBeVisible();
  expect(await card.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  await card.getByRole("button", { name: "关闭来源" }).click();
  await expect(reading).toBeHidden();
});
