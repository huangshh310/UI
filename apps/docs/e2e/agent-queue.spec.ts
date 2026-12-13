import { expect, test } from "./support/test";

test("智能体队列支持暂停、并发调节、任务详情置顶取消与窄屏堆叠", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto("/components/agent-queue");

  const panel = page.locator("#basic [data-slot=agent-queue]");
  await expect(panel).toBeVisible();
  await expect(panel.getByRole("img", { name: /队列深度/ })).toBeVisible();

  // 暂停切换
  const pauseBtn = panel.getByRole("button", { name: "暂停队列" });
  await pauseBtn.click();
  await expect(panel.getByRole("button", { name: "继续队列" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  // 增加并发工作槽 4 -> 5
  await panel.getByRole("button", { name: "增加一个工作槽" }).click();
  await expect(panel.getByText("4/5").first()).toBeVisible();

  // 打开排队任务详情并执行移至队首与取消
  const secondQueued = panel.getByRole("button", { name: /向量化 240 篇文档/ });
  await secondQueued.click();
  const dialog = panel.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: /移至队首/ }).click();
  await dialog.getByRole("button", { name: /取消任务/ }).click();
  await expect(panel.getByRole("button", { name: /向量化 240 篇文档/ })).toHaveCount(0);

  await page.setViewportSize({ width: 375, height: 850 });
  await expect
    .poll(async () => panel.evaluate((el) => el.scrollWidth - el.clientWidth))
    .toBeLessThanOrEqual(1);
});
