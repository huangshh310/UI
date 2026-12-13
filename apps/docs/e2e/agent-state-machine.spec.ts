import { expect, test } from "./support/test";
const path = "/components/agent-state-machine";
test("智能体状态机键盘批准和拒绝后分别到达对应状态", async ({ page }) => {
  await page.goto(path + "#approval");
  const panel = page.locator("#approval [data-slot=agent-state-machine]");
  const wait = panel.getByRole("button", { name: /^等待审批/ });
  await wait.focus();
  await page.keyboard.press("Enter");
  const card = page.getByRole("dialog", { name: "等待审批" });
  await expect(card.getByRole("button", { name: "批准" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(card).toHaveCount(0);
  await expect(panel.getByRole("status")).toHaveText("已发布");
  await expect(wait).toBeFocused();
  await page.getByRole("button", { name: "重置审批" }).click();
  await wait.click();
  await card.getByRole("button", { name: "拒绝" }).click();
  await expect(panel.getByRole("status")).toHaveText("已取消");
});
test("智能体状态机窄屏缩放后可读路径比例，减少动态效果时等待手动操作", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 890 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(path + "#basic");
  const panel = page.locator("#basic [data-slot=agent-state-machine]");
  await expect(panel.getByRole("status")).toHaveText("等待确认");
  await expect
    .poll(() =>
      panel.evaluate((root) => {
        const r = root.getBoundingClientRect();
        return [...root.querySelectorAll("button")].every((b) => {
          const a = b.getBoundingClientRect();
          return a.left >= r.left && a.right <= r.right && a.bottom <= r.bottom;
        });
      }),
    )
    .toBe(true);
  await panel.getByRole("button", { name: /^需要授权/ }).click();
  await expect(page.getByRole("dialog")).toContainText("25%");
  await page.keyboard.press("Escape");
  await panel.getByRole("button", { name: /^等待确认/ }).click();
  await page.getByRole("button", { name: "批准", exact: true }).click();
  await expect(panel.getByRole("status")).toContainText("调用工具");
  expect(await panel.evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0);
});
