import { readFile } from "node:fs/promises";
import { expect, test } from "./support/test";

test("分类和跨分类搜索可用键盘切换，编辑时输入法确认不触发保存", async ({ page }) => {
  await page.goto("/components/memory-panel#basic");
  const panel = page.locator("#basic [data-slot=memory-panel]");
  await panel.getByRole("switch").focus();
  await page.keyboard.press("Tab");
  await expect(panel.getByRole("radio", { name: /全部/ })).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(panel.getByRole("radio", { name: /个人偏好/ })).toBeChecked();
  await expect(panel.getByRole("button", { name: /编辑.*React/ })).toHaveCount(0);
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  const search = panel.getByRole("textbox", { name: "搜索记忆" });
  await expect(search).toBeFocused();
  await search.fill("react");
  const edit = panel.getByRole("button", { name: /编辑.*React/ });
  await edit.focus();
  await page.keyboard.press("Enter");
  const draft = panel.getByRole("textbox", { name: "编辑记忆" });
  await draft.fill("使用 React");
  await draft.dispatchEvent("keydown", { key: "Enter", isComposing: true });
  await expect(draft).toBeFocused();
  await draft.press("Shift+Enter");
  await page.keyboard.insertText("按需加载");
  await draft.press("Enter");
  await expect(panel.getByRole("button", { name: /编辑.*按需加载/ })).toBeFocused();
  await search.press("Escape");
  await expect(panel.getByRole("button", { name: "搜索记忆" })).toBeFocused();
});

test("受控列表暂停和总开关分别决定下次对话的可用条目", async ({ page }) => {
  await page.goto("/components/memory-panel#controlled");
  const demo = page.locator("#controlled");
  const available = demo.getByText(/下次对话可用的记忆：/);
  await expect(available).not.toContainText("会议结束");
  await demo.getByText(/会议结束后整理待办事项/).hover();
  await demo.getByRole("button", { name: /恢复.*会议/ }).click();
  await expect(available).toContainText("会议结束");
  await demo.getByRole("switch").click();
  await expect(available).toHaveText(/记忆：无/);
  await expect(demo.getByRole("listitem")).toHaveCount(2);
  await expect(demo.getByText(/不会删除/)).toBeVisible();
});

test("撤销将条目放回原位，超时后恢复导出按钮", async ({ page }) => {
  await page.clock.install();
  await page.goto("/components/memory-panel#categories");
  const panel = page.locator("#categories [data-slot=memory-panel]");
  const forget = panel.getByRole("button", { name: /遗忘.*周一/ });
  const undo = panel.getByRole("button", { name: "撤销" });
  const action = panel.getByRole("button", { name: "导出记忆" });
  await forget.click();
  await expect(undo).toBeFocused();
  await expect(action).toHaveCount(0);
  await undo.click();
  await expect(panel.getByRole("listitem").first()).toContainText("周一");
  await forget.click();
  await expect(undo).toBeVisible();
  await page.clock.fastForward(10001);
  await expect(undo).toHaveCount(0);
  const download = page.waitForEvent("download");
  await action.click();
  const content = JSON.parse(await readFile(await (await download).path(), "utf8"));
  expect(content).toEqual([expect.objectContaining({ id: "train" })]);
});

test.describe("窄屏触控", () => {
  test.use({
    hasTouch: true,
    viewport: { width: 375, height: 860 },
    colorScheme: "dark",
    reducedMotion: "reduce",
  });
  test("分类栏可横向选择，新建条目后直接显示操作", async ({ page }) => {
    await page.goto("/components/memory-panel#categories");
    const panel = page.locator("#categories [data-slot=memory-panel]");
    await panel.getByRole("radio", { name: /阅读清单/ }).tap();
    await panel.getByRole("button", { name: "新建记忆" }).tap();
    await panel.getByRole("textbox").fill("阅读项目规范");
    await panel.getByRole("button", { name: "保存" }).tap();
    const edit = panel.getByRole("button", { name: /编辑.*阅读项目/ });
    await expect(edit).toHaveCSS("opacity", "1");
    await expect(panel.getByRole("listitem")).toHaveCount(1);
    expect(await panel.evaluate((e) => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(1);
    expect(await panel.evaluate((e) => e.getAnimations({ subtree: true }).length)).toBe(0);
  });
});
