/**
 * 展示与反馈组件（批次 D1）真实浏览器交互与双主题 axe 校验。
 */
import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "./support/test";

const DISPLAY_SLUGS = [
  "card",
  "attachment",
  "badge",
  "alert",
  "toast",
  "progress",
  "skeleton",
  "separator",
  "spinner",
  "empty-state",
] as const;

test("Toast 触发通知卡片并可手动关闭", async ({ page }) => {
  await page.goto("/components/toast");
  const block = page.getByTestId("specimen-block").first();
  await block.getByRole("button", { name: "成功通知" }).click();
  await expect(page.getByText("已同步最新 Registry")).toBeVisible();
  await page.getByRole("button", { name: "关闭通知" }).first().click();
});

test("Alert 可关闭按钮正常收起横幅", async ({ page }) => {
  await page.goto("/components/alert");
  const block = page.getByTestId("specimen-block").first();
  await expect(block.getByText("发现 1 个待更新的锁版本依赖")).toBeVisible();
  await block.getByRole("button", { name: "关闭提示" }).click();
  await expect(block.getByText("发现 1 个待更新的锁版本依赖")).toBeHidden();
});

test("Alert accent 不使用加粗左侧色条作为状态标识", async ({ page }) => {
  await page.goto("/components/alert");
  const accent = page.locator('[data-slot="alert"][data-appearance="accent"]').first();

  await expect(accent).toBeVisible();
  const borders = await accent.evaluate((element) => {
    const style = getComputedStyle(element);
    return { left: style.borderLeftWidth, top: style.borderTopWidth };
  });
  expect(borders.left).toBe(borders.top);
});

test("Attachment 详情页包含 6 组示例，液态进度、错误重试与对话托盘交互正常", async ({ page }) => {
  await page.goto("/components/attachment");
  await expect(page.getByTestId("specimen-block")).toHaveCount(6);

  const queue = page.locator("#upload-queue");
  await queue.getByRole("button", { name: "+24%" }).click();
  await expect(queue.getByText("液态同步中 · 88%")).toBeVisible();
  await queue.getByRole("button", { name: "重试上传 字体资源归档.zip" }).click();
  await expect(queue.getByText("已重新同步 · 9.4 MB")).toBeVisible();

  const composer = page.locator("#composer-tray");
  await expect(composer.getByText("3 个附件")).toBeVisible();
  await composer.getByRole("button", { name: "添加附件" }).click();
  await expect(composer.getByText("4 个附件")).toBeVisible();
  await composer.getByRole("button", { name: "移除 tokens.css" }).click();
  await expect(composer.getByText("3 个附件")).toBeVisible();
});

for (const slug of DISPLAY_SLUGS) {
  for (const theme of ["light", "dark"] as const) {
    test(`${slug} 的详情页在${theme === "light" ? "浅色" : "深色"}主题下没有 axe 违规`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme: theme });
      await page.goto(`/components/${slug}`);

      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(
        violations.map(
          ({ id, help, nodes }) =>
            `${id}: ${help}; ${nodes.map((node) => `${node.target.join(" ")} (${node.failureSummary ?? ""})`).join(" | ")}`,
        ),
      ).toEqual([]);
    });
  }
}
