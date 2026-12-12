import { expect, test } from "./support/test";

test("agent-activity-log 阅读历史时保持位置，分支汇合后可在日志内批准或暂缓", async ({ page }) => {
  await page.goto("/components/agent-activity-log");
  const demo = page.locator("#basic");
  const log = demo.getByRole("region", { name: /活动日志/ });
  const skip = demo.getByRole("button", { name: "跳到审批" });
  await demo.getByRole("button", { name: "暂停" }).click();
  const branches = log.locator('svg[data-slot="activity-rail"] path');
  await expect(branches).toHaveCount(3);
  await skip.click();
  await expect(log.getByRole("button", { name: "批准" })).toBeInViewport();
  await expect(branches).toHaveCount(3);
  const ends = await branches.evaluateAll((paths) =>
    paths.slice(1).map((el) => {
      const path = el as SVGPathElement;
      const pt = path.getPointAtLength(path.getTotalLength());
      return [pt.x, pt.y];
    }),
  );
  expect(ends[0]).toEqual(ends[1]);
  await log.getByRole("button", { name: "暂缓" }).click();
  await expect(log.getByText("已暂缓")).toBeVisible();
  await expect(log.getByText("已发布到生产环境")).toHaveCount(0);
  await demo.getByRole("button", { name: "重播" }).click();
  await skip.click();
  await log.getByRole("button", { name: "批准" }).click();
  await expect(log.getByText("已发布到生产环境")).toBeInViewport();
  await demo.getByRole("button", { name: "重播" }).click();
  await expect(log.getByText("1 项失败")).toBeInViewport({ timeout: 8000 });
  await demo.getByRole("button", { name: "暂停" }).click();
  await log.focus();
  await page.keyboard.press("Home");
  await expect.poll(() => log.evaluate((el) => el.scrollTop)).toBe(0);
  await skip.click();
  await expect(log.getByRole("button", { name: "批准" })).not.toBeInViewport();
});

test("agent-activity-log 窄屏长消息不遮挡时间且减弱动态效果时不播放", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 850 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/components/agent-activity-log");
  const log = page.locator("#basic").getByRole("region", { name: /活动日志/ });
  await expect(log.getByRole("button", { name: "批准" })).toBeVisible();
  expect(await log.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  expect(await log.evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0);
});
