import { expect, test } from "./support/test";

test.describe("RunningNow 展示页交互与响应式", () => {
  test("桌面端支持暂停、继续、待处理打开与键盘导航，移动端 320px 无横向溢出", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/components/running-now");

    const cleanRoot = page.locator('[data-slot="running-now"][data-surface="clean"]').first();
    await expect(cleanRoot).toBeVisible();
    const trigger = cleanRoot.getByRole("button", { name: /3.*运行中.*1.*待处理/ });
    await expect(trigger).toHaveAttribute("aria-expanded", "true");

    await cleanRoot.getByRole("button", { name: "暂停 数据导入管道" }).click();
    await expect(cleanRoot.getByRole("button", { name: /2.*运行中.*1.*待处理/ })).toBeVisible();

    await cleanRoot.getByRole("button", { name: "继续 依赖版本升级" }).click();
    await expect(cleanRoot.getByRole("button", { name: /3.*运行中.*1.*待处理/ })).toBeVisible();

    await cleanRoot.getByRole("button", { name: /打开.*退款复核/ }).click();
    await expect(page.getByText(/已打开并完成审批：退款复核/)).toBeVisible();
    await expect(cleanRoot.getByRole("button", { name: /3.*运行中/ })).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(cleanRoot.getByRole("dialog")).toHaveCount(0);

    const updatedTrigger = cleanRoot.locator('button[aria-haspopup="dialog"]');
    await updatedTrigger.focus();
    await page.keyboard.press("ArrowDown");
    await expect(cleanRoot.getByRole("dialog")).toBeVisible();

    await page.setViewportSize({ width: 320, height: 800 });
    const dialogBox = await cleanRoot.getByRole("dialog").boundingBox();
    expect(dialogBox).not.toBeNull();
    expect(dialogBox!.x).toBeGreaterThanOrEqual(0);
    expect(dialogBox!.x + dialogBox!.width).toBeLessThanOrEqual(321);
  });
});
