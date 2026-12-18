import { expect, test } from "./support/test";

test("Model Picker：悬停评分条联动、思考倍率换算、推理强度折叠与键盘导航", async ({ page }) => {
  await page.goto("/components/model-picker#basic");

  const root = page.locator("#basic [data-slot=model-picker]");
  const trigger = root.locator("[data-slot=model-picker-trigger]");
  const panel = root.locator("[data-slot=model-picker-panel]");
  const footer = root.locator("[data-slot=model-picker-footer-summary]");

  await expect(root).toBeVisible();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await expect(panel).toHaveAttribute("data-open", "true");
  await expect(footer).toContainText("~8.4s");
  await expect(footer).toContainText("$25");

  // 1. 悬停 GPT-5：底部实时更新且其余行淡出
  const opusOpt = panel.getByRole("option", { name: /Claude Opus/ });
  const gptOpt = panel.getByRole("option", { name: /GPT-5/ });
  const autoOpt = panel.getByRole("option", { name: /Auto/ });

  await gptOpt.hover();
  await expect(footer).toContainText("~3.6s");
  await expect(footer).toContainText("$15");
  await expect(opusOpt).toHaveAttribute("data-dimmed", "true");
  await expect(gptOpt).not.toHaveAttribute("data-dimmed", "true");

  // 2. 悬停 Auto：展示按需分配说明
  await autoOpt.hover();
  await expect(footer).toContainText("按消息自动分配");

  // 移出列表恢复预览当前选中模型 Claude Opus
  await trigger.hover();
  await expect(footer).toContainText("~8.4s");

  // 3. 切换推理强度 低 / 中 / 高 验证倍率换算，再关闭深度思考折叠 Effort
  await panel.getByRole("radio", { name: "低", exact: true }).click();
  await expect(footer).toContainText("~3.4s");

  await panel.getByRole("radio", { name: "中", exact: true }).click();
  await expect(footer).toContainText("~5.3s");

  const thinkingSwitch = panel.getByRole("switch", { name: "深度思考" });
  const effortWrap = panel.locator("[data-slot=model-picker-effort-wrap]");
  await thinkingSwitch.click();
  await expect(thinkingSwitch).toHaveAttribute("aria-checked", "false");
  await expect(effortWrap).toHaveAttribute("data-open", "false");
  await expect(footer).toContainText("~2.1s");

  // 4. 开启联网搜索
  const webSwitch = panel.getByRole("switch", { name: "联网搜索" });
  await webSwitch.click();
  await expect(webSwitch).toHaveAttribute("aria-checked", "true");

  // 5. 点击选中 GPT-5，关闭菜单并更新触发器
  await gptOpt.click();
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await expect(trigger).toContainText("GPT-5");

  // 6. 键盘 ArrowDown 展开、列表方向键遍历、Escape 关闭并归还焦点
  await trigger.focus();
  await page.keyboard.press("ArrowDown");
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("ArrowDown");
  await expect(footer).toContainText("~0.4s");
  await page.keyboard.press("Escape");
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await expect(trigger).toBeFocused();
});

test("Model Picker：Classic 托盘顶部右对齐风格与 360px 窄屏无横向溢出", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 900 });
  await page.goto("/components/model-picker#classic");

  const classic = page.locator("#classic [data-slot=model-picker]");
  const panel = classic.locator("[data-slot=model-picker-panel]");

  await expect(classic).toHaveAttribute("data-surface", "classic");
  await expect(panel).toHaveAttribute("data-side", "top");
  await expect(panel).toHaveAttribute("data-align", "end");
  await expect(panel).toHaveAttribute("data-open", "true");

  const box = await panel.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.width).toBeLessThanOrEqual(328);
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(360);
});

test("Model Picker：多供应商 Tabs 与同屏 Sections 切换", async ({ page }) => {
  await page.goto("/components/model-picker#providers");
  const providersRoot = page.locator("#providers [data-slot=model-picker]");
  await expect(providersRoot.getByRole("tablist", { name: "模型分组" })).toBeVisible();
  await providersRoot.getByRole("button", { name: "向右滚动分组" }).click();
  await providersRoot.getByRole("tab", { name: "DeepSeek" }).click();
  await expect(providersRoot.getByRole("option", { name: /DeepSeek R1/ })).toBeVisible();

  await page.locator("#providers").getByRole("button", { name: "同屏分区（Sections）" }).click();
  await expect(providersRoot.getByRole("tablist")).toHaveCount(0);
  await expect(providersRoot.locator("[data-slot=model-picker-section-header]")).toHaveCount(4);
});

test("Model Picker：多 Agent CLI 运行时切换与触发器来源展示", async ({ page }) => {
  await page.goto("/components/model-picker#agent-clis");
  const cliRoot = page.locator("#agent-clis [data-slot=model-picker]");
  const cliTrigger = cliRoot.locator("[data-slot=model-picker-trigger]");
  await expect(cliTrigger).toContainText("Claude Code");
  await cliRoot.getByRole("tab", { name: "Codex CLI" }).click();
  await expect(cliRoot.locator("[data-slot=model-picker-header]")).toContainText("沙箱执行");
  await cliRoot.getByRole("option", { name: /GPT-5\.3 Codex/ }).click();
  await expect(cliTrigger).toContainText("Codex CLI");
  await expect(cliTrigger).toContainText("GPT-5.3 Codex");
});
