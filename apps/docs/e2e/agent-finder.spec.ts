import { expect, test } from "./support/test";

test("图标移动、菜单操作与快速查看恢复焦点", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 930 });
  await page.goto("/components/agent-finder");
  const app = page.locator("#basic [data-slot=agent-finder]");
  const icon = app.getByRole("option", { name: /规划助手/ });
  await icon.click();
  await expect(icon.getByText("规划助手").locator("..")).not.toHaveCSS(
    "background-color",
    "rgba(0, 0, 0, 0)",
  );
  const start = await icon.boundingBox();
  const x = start!.x + start!.width / 2;
  const y = start!.y + 32;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 110, y, { steps: 8 });
  await page.mouse.up();
  await expect.poll(async () => (await icon.boundingBox())!.x).toBeGreaterThan(start!.x + 75);
  await icon.press("Alt+ArrowDown");
  await expect.poll(async () => (await icon.boundingBox())!.y).toBeGreaterThan(start!.y + 40);
  await icon.press("Shift+F10");
  await page.getByRole("menuitem", { name: "暂停" }).click();
  await expect(icon).toHaveAccessibleName(/等待/);
  await icon.dblclick();
  await expect(app.getByRole("option").first()).toBeFocused();
  const file = app.getByRole("option", { name: /发布计划.pdf/ });
  await file.click();
  await file.press("Space");
  await expect(page.getByRole("dialog")).toContainText("响应");
  await page.keyboard.press("Escape");
  await expect(file).toBeFocused();
  await file.press("Backspace");
  await expect(icon).toBeVisible();
});

test("窄屏三列图标与列表导航", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto("/components/agent-finder");
  const app = page.locator("#basic [data-slot=agent-finder]");
  await expect(app.getByRole("option").first()).toBeVisible();
  expect(
    await app
      .getByRole("option")
      .evaluateAll((els) => new Set(els.map((n) => n.getBoundingClientRect().left)).size),
  ).toBe(3);
  await app.getByRole("radio", { name: "列表" }).click();
  await app.getByRole("row", { name: /规划助手/ }).click();
  await page.keyboard.press("ArrowRight");
  await expect(app.getByRole("row", { name: /发布计划.pdf/ })).toBeVisible();
  await page.keyboard.press("Space");
  await expect(page.getByRole("dialog")).toContainText("规划助手");
  expect(await app.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
});
