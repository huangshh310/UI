import { expect, test } from "./support/test";

test("rerank-list 在悬停、聚焦和暂停期间保留评分进度，按重排结果切换问题", async ({ page }) => {
  await page.clock.install();
  await page.goto("/components/rerank-list");
  const panel = page.locator('[data-slot="rerank-list"]').first();
  const list = panel.getByRole("list");
  const first = list.getByRole("button").first();
  await panel.getByRole("button", { name: "暂停重排" }).click();
  const label = (await first.textContent()) ?? "";
  expect(label).not.toBe("");
  await page.clock.runFor(1500);
  expect(await first.textContent()).toBe(label);
  await panel.getByRole("button", { name: "播放重排" }).click();
  await first.hover();
  const held = await list.innerText();
  await page.clock.runFor(1600);
  expect(await list.innerText()).toBe(held);
  await first.focus();
  await page.mouse.move(0, 0);
  await page.clock.runFor(1600);
  expect(await list.innerText()).toBe(held);
  await page.keyboard.press("Shift+Tab");
  await page.clock.runFor(3600);
  await expect(first).toHaveAccessibleName(/第 1 名.*双密钥轮换.*已入选/);
  await expect(panel.getByRole("status")).toContainText("双密钥轮换");
  await page.clock.runFor(4800);
  await expect(panel.getByText("订单取消后，为什么还显示扣款？")).toBeVisible();
  await panel.getByRole("button", { name: "暂停重排" }).click();
  await panel.getByRole("button", { name: "上一个问题" }).click();
  await expect(first).toHaveAccessibleName(/第 1 名.*双密钥轮换.*已入选/);
});

test("rerank-list 减少动态效果时展示结果，窄屏支持键盘浏览、截取和长列表滚动", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 850 });
  await page.goto("/components/rerank-list");
  const panels = page.locator('[data-slot="rerank-list"]');
  const basic = panels.first();
  await expect(basic.getByRole("status")).toContainText("双密钥轮换");
  await basic.getByRole("button", { name: "下一个问题" }).click();
  await expect(basic.getByText("订单取消后，为什么还显示扣款？")).toBeVisible();
  const extended = panels
    .filter({ has: page.getByRole("button", { name: "增加入选数量" }) })
    .first();
  const list = extended.getByRole("list");
  await expect(list.getByRole("button", { name: /已入选/ })).toHaveCount(3);
  await extended.getByRole("button", { name: "减少入选数量" }).click();
  await expect(list.getByRole("button", { name: /已入选/ })).toHaveCount(2);
  await list.getByRole("button").first().focus();
  await page.keyboard.press("End");
  await expect(list.getByRole("button").last()).toBeFocused();
  expect(await list.evaluate((node) => node.scrollTop)).toBeGreaterThan(0);
  await page.keyboard.press("Enter");
  await expect(list.getByRole("article")).toContainText("相似度");
  expect(
    await panels.evaluateAll((nodes) => nodes.every((el) => el.scrollWidth <= el.clientWidth + 1)),
  ).toBe(true);
  await page.keyboard.press("Escape");
  await expect(list.getByRole("article")).toBeHidden();
});
