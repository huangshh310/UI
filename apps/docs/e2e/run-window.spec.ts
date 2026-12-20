import { expect, test } from "./support/test";

test.describe("RunWindow 展示页交互与响应式", () => {
  test("桌面端支持键盘平移、缩放与阶段切换，移动端 320px 无横向溢出", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/components/run-window");

    const cleanCard = page.locator('[data-slot="run-window"][data-surface="clean"]').first();
    await expect(cleanCard).toBeVisible();
    await expect(cleanCard.getByText("增量快照同步")).toBeVisible();
    await expect(cleanCard.getByText(/运行中 · 剩余/)).toBeVisible();

    const moveBtn = cleanCard.getByRole("button", { name: /调度代理/ });
    await moveBtn.focus();
    await page.keyboard.press("ArrowRight");
    await expect(cleanCard.getByText("10:45", { exact: true })).toBeVisible();
    await expect(cleanCard.getByText("14:15", { exact: true })).toBeVisible();

    const endHandle = cleanCard.getByRole("button", { name: /调整结束时间/ });
    await endHandle.focus();
    await page.keyboard.press("ArrowRight");
    await expect(cleanCard.getByText("14:30", { exact: true })).toBeVisible();

    await cleanCard.getByRole("button", { name: "查看" }).click();
    await expect(page.getByText(/可拖拽色块或两端手柄调整窗口/)).toBeVisible();

    const classicCard = page.locator('[data-slot="run-window"][data-surface="classic"]').first();
    await expect(classicCard).toBeVisible();
    const phaseBtn = classicCard.getByRole("button", { name: /时段：运行中/ });
    await phaseBtn.click();
    await expect(classicCard.getByText("已完成", { exact: true })).toBeVisible();
    await classicCard.getByRole("button", { name: /时段：已完成/ }).click();
    await expect(classicCard.getByText(/距开始/)).toBeVisible();

    await page.setViewportSize({ width: 320, height: 800 });
    const cards = page.locator('[data-slot="run-window"]');
    expect(
      await cards.evaluateAll((nodes) => nodes.every((el) => el.scrollWidth <= el.clientWidth + 1)),
    ).toBe(true);
  });
});
