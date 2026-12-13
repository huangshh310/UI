import { expect, test } from "./support/test";

test("智能体路线图定位今天并在切换任务时跟随详情，批准后恢复工作", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto("/components/agent-roadmap");
  const panel = page.locator("#basic [data-slot=agent-roadmap]");
  const scroll = panel.locator("[data-slot=road-scroll]");
  await expect(scroll).toHaveAttribute("data-scale", "week");
  await expect.poll(() => scroll.evaluate((node) => node.scrollLeft)).toBeGreaterThan(0);
  await expect(panel.locator("[data-slot=road-link]")).toHaveCount(3);
  for (const row of await panel.locator("[data-slot=road-lane]").all()) {
    await expect
      .poll(async () => {
        const name = await row.locator("[data-slot=road-name]").boundingBox();
        const bar = await row.locator("[data-slot=road-bar]").boundingBox();
        return bar!.y - name!.y - name!.height;
      })
      .toBeGreaterThanOrEqual(0);
  }
  const migration = panel.getByRole("button", { name: /迁移到 Node/ });
  await migration.click();
  const card = panel.getByRole("group");
  await expect(card).toContainText("延期 6 周");
  await page.keyboard.press("ArrowDown");
  await expect(card).toContainText("延期 7 天");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Tab");
  await expect(card.getByRole("button", { name: "批准升级" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(card).toContainText("继续审查");
  await page.keyboard.press("Escape");
  await expect(card).toHaveCount(0);
  await expect(panel.getByRole("button", { name: /安全审查/ })).toBeFocused();
  await expect(page.locator("#days [data-slot=road-scroll]")).toHaveAttribute("data-scale", "day");
});

test("智能体路线图在窄屏内横向滚动，详情不超出面板，减少动态效果时无动画", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 890 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/components/agent-roadmap");
  const panel = page.locator("#basic [data-slot=agent-roadmap]");
  const scroll = panel.locator("[data-slot=road-scroll]");
  await panel.getByRole("button", { name: /安全审查/ }).click();
  const before = await scroll.evaluate((node) => node.scrollLeft);
  await page.keyboard.press("End");
  await expect(panel.getByRole("group")).toContainText("实际完成");
  await expect.poll(() => scroll.evaluate((node) => node.scrollLeft)).toBeLessThan(before);
  const bounds = await panel.boundingBox();
  const card = await panel.getByRole("group").boundingBox();
  const last = panel.getByRole("button", { name: /客户流失分析/ });
  await expect(last).toBeFocused();
  const name = await last.locator("[data-slot=road-name]").boundingBox();
  expect(card!.y + card!.height).toBeLessThanOrEqual(name!.y);
  expect(card!.y).toBeGreaterThanOrEqual(bounds!.y);
  expect(card!.x).toBeGreaterThanOrEqual(bounds!.x);
  expect(card!.x + card!.width).toBeLessThanOrEqual(bounds!.x + bounds!.width);
  expect(await panel.evaluate((node) => node.getAnimations({ subtree: true }).length)).toBe(0);
  for (const specimen of await page.locator("[data-slot=agent-roadmap]").all()) {
    const box = await specimen.boundingBox();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(375);
    expect(
      await specimen.evaluate((node) => node.scrollWidth - node.clientWidth),
    ).toBeLessThanOrEqual(1);
  }
});
