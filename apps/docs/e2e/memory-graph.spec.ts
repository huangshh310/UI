import { expect, test } from "./support/test";

const basic = "#basic [data-slot=memory-graph]";

test("记忆图谱从记忆跳到来源，停用后立即停止调用", async ({ page }) => {
  await page.goto("/components/memory-graph#basic");
  const graph = page.locator(basic);
  const memory = graph.getByRole("button", { name: /新版将于/ });
  await memory.hover();
  await expect(graph.locator("svg path[stroke-dasharray='4 4']").first()).toBeVisible();
  await memory.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("第四季度设计预算");
  await dialog.getByRole("button", { name: /Notion/ }).click();
  await expect(dialog).toHaveAccessibleName(/Notion/);
  await page.keyboard.press("Escape");
  const source = graph.getByRole("button", { name: /Notion/ });
  await expect(source).toBeFocused();
  const linear = graph.getByRole("list", { name: "工具" }).getByRole("button", { name: /Linear/ });
  await linear.click();
  await dialog.getByRole("switch").click();
  await expect(dialog.getByRole("switch")).not.toBeChecked();
  await expect(linear).toContainText("已停用");
  await expect(graph.getByRole("button", { name: /个人助手/ })).not.toContainText("正在使用Linear");
});

test("连接工具与文件保留其余卡片的位置，支持撤销遗忘", async ({ page }) => {
  await page.goto("/components/memory-graph#basic");
  const graph = page.locator(basic);
  const agent = graph.getByRole("button", { name: /个人助手/ });
  const first = graph.getByRole("button", { name: /偏好简短回答/ });
  const before = await first.boundingBox();
  await agent.click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: /日历/ }).click();
  await expect(graph.getByRole("button", { name: /日历/ })).toBeVisible();
  await agent.click();
  await dialog.locator('input[type="file"]').setInputFiles({
    name: "交付安排.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("文件名测试"),
  });
  const added = graph.getByRole("button", { name: /交付安排.pdf/ });
  await expect(added).toBeVisible();
  expect((await first.boundingBox())?.x).toBe(before?.x);
  await added.click();
  await dialog.getByRole("button", { name: "遗忘" }).click();
  await expect(added).toHaveCount(0);
  await page.locator("#basic").getByRole("button", { name: /撤销/ }).click();
  await expect(added).toBeVisible();
});

test("学习替代记录时保留原记忆并沿来源工具传递", async ({ page }) => {
  await page.goto("/components/memory-graph#learning");
  const demo = page.locator("#learning");
  await demo.getByRole("button", { name: /更新排期/ }).click();
  await expect(demo.getByRole("button", { name: /周五发布/ })).toBeVisible();
  await expect(demo.getByRole("button", { name: /周四发布/ })).toContainText("已过时");
  await expect(demo.locator("[data-mg-pulse]").first()).toBeAttached();
  await demo.getByRole("button", { name: /周四发布/ }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: /周五发布/ })
    .click();
  await expect(page.getByRole("dialog")).toHaveAccessibleName(/周五发布/);
});

test("窄屏堆叠，更多列表中的关联跳转可用，减少动态效果时无动画", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "dark" });
  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto("/components/memory-graph#overflow");
  const demo = page.locator("#overflow [data-slot=memory-graph]");
  const agent = demo.locator("[data-mg-part=agent]");
  const first = demo.getByRole("list", { name: "记忆" }).getByRole("button").first();
  await agent.focus();
  await page.keyboard.press("ArrowLeft");
  await expect(first).toBeFocused();
  expect((await agent.boundingBox())!.y).toBeLessThan((await first.boundingBox())!.y);
  await page.keyboard.press("End");
  await expect(demo.getByRole("button", { name: /另有 3 条记忆/ })).toBeFocused();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: /保留原始录音/ }).click();
  await dialog.getByRole("button", { name: /录音库/ }).click();
  await expect(dialog).toHaveAccessibleName(/录音库/);
  expect(await demo.evaluate((node) => node.scrollWidth - node.clientWidth)).toBeLessThanOrEqual(1);
  expect(await demo.evaluate((node) => node.getAnimations({ subtree: true }).length)).toBe(0);
});
