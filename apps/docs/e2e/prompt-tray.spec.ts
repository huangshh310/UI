import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "./support/test";

test.describe("Prompt Input 页面 PromptTray 交互、无障碍与响应式", () => {
  for (const theme of ["light", "dark"] as const) {
    test(`在 ${theme} 主题下无 axe 违规且桌面无横向溢出`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.goto("/components/prompt-input");
      await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
      await expect(page.locator('[data-slot="prompt-tray"]').first()).toBeVisible();

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(1);

      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(
        violations.map(
          ({ id, help, nodes }) =>
            `${id}: ${help}; ${nodes.map((n) => `${n.html} -> ${n.failureSummary}`).join(" | ")}`,
        ),
      ).toEqual([]);
    });
  }

  test("支持附件移除、+ 菜单搜索与模式/开关选择、分组模型切换、语音备忘、思考计时停止与 320px 窄屏无横向溢出", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/components/prompt-input#prompt-tray");

    const tray = page.locator("#prompt-tray [data-slot='prompt-tray']").first();
    await expect(tray).toBeVisible();
    await expect(tray).toContainText("设计评审 — 第 48 周.pdf");
    await expect(tray).toContainText("composer-v8.png");

    await tray.getByRole("button", { name: "移除 设计评审 — 第 48 周.pdf" }).click();
    await expect(tray).not.toContainText("设计评审 — 第 48 周.pdf");

    await tray.getByRole("button", { name: "打开模式、文件与选项" }).click();
    const menu = page.locator('[data-slot="prompt-tray-plus-menu"]');
    await expect(menu).toBeVisible();
    await menu.getByRole("switch", { name: "联网搜索" }).click();
    await menu.getByRole("switch", { name: "深度思考" }).click();
    await menu.getByRole("button", { name: /规划/ }).click();

    await expect(tray.getByRole("button", { name: "规划模式，点击清除" })).toBeVisible();
    await expect(tray.getByRole("button", { name: "联网搜索已开启，点击关闭" })).toBeVisible();
    await expect(tray.getByRole("button", { name: "深度思考已开启，点击关闭" })).toBeVisible();

    await tray.getByRole("button", { name: "当前模型：Claude Sonnet 5.5" }).click();
    const modelMenu = page.locator('[data-slot="prompt-tray-model-menu"]');
    await expect(modelMenu).toBeVisible();
    const menuBox = await modelMenu.boundingBox();
    expect(menuBox && menuBox.height).toBeGreaterThan(180);
    await modelMenu.getByRole("menuitemradio", { name: "GPT-5", exact: true }).click();
    await expect(tray.getByRole("button", { name: "当前模型：GPT-5" })).toBeVisible();

    await tray.getByRole("button", { name: "录制语音备忘" }).click();
    await expect(tray.locator('[data-slot="prompt-tray-voice-bar"]')).toBeVisible();
    await tray.getByRole("button", { name: "附加语音备忘" }).click();
    await expect(tray).toContainText("语音备忘");

    await tray.getByRole("button", { name: "发送" }).click();
    await expect(tray.locator('[data-slot="prompt-tray-thinking"]')).toContainText(
      "GPT-5 正在思考",
    );
    await expect(tray.getByTestId("prompt-tray-thinking-timer")).toBeVisible();
    await tray.getByRole("button", { name: "停止生成" }).click();
    await expect(tray.locator('[data-slot="prompt-tray-thinking"]')).toHaveCount(0);

    await page.setViewportSize({ width: 320, height: 840 });
    const overflow = await tray.evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(overflow).toBeLessThanOrEqual(2);
  });
});
