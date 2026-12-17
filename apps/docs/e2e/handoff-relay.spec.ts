import { expect, test } from "./support/test";

test("接力交接：点击智能体打开顶层检查器并支持时间点跳转与 Esc 归还焦点", async ({ page }) => {
  await page.goto("/components/handoff-relay#basic");
  const block = page.locator("#basic [data-slot=handoff-relay]");
  await expect(block.getByRole("heading", { name: "接力交接" })).toBeVisible();

  const researcherBtn = block.getByRole("button", { name: /调研/ });
  await researcherBtn.click();

  const popup = page.locator("[data-slot=relay-agent-card]");
  await expect(popup).toBeVisible();
  await expect(popup).toContainText("智能体 2 / 4");
  await expect(popup).toContainText("分析 · Pro 5");

  await popup.getByRole("button", { name: /跳转至 1\.8s/ }).click();
  await expect(popup).toBeHidden();
  await expect(block.getByText("已暂停于 1.8s")).toBeVisible();

  await researcherBtn.click();
  await expect(popup).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(popup).toBeHidden();
  await expect(researcherBtn).toBeFocused();
});

test("接力交接：Classic 外部受控时钟驱动终态徽章且窄屏无横向溢出", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 900 });
  await page.goto("/components/handoff-relay#classic");
  const block = page.locator("#classic [data-slot=handoff-relay]");
  await expect(block).toHaveAttribute("data-surface", "classic");
  expect(await block.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);

  const slider = page.locator("#classic").getByRole("slider", { name: "外部时钟进度" });
  await slider.fill("6200");
  await expect(block.getByText("已失败", { exact: true })).toBeVisible();
  await expect(block.getByText("检测到未声明的破坏性导出变更，已中止发布")).toBeVisible();
});
