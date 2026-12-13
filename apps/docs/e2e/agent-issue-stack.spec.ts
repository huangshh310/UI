import { expect, test } from "./support/test";
const panel = "#basic [data-slot=agent-issue-stack]";
test("问题轮播暂停、首尾翻页和窄屏循环条", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/components/agent-issue-stack");
  const stack = page.locator(panel);
  await stack.hover();
  await stack.press("Home");
  await stack.getByRole("button", { name: "上一个问题" }).click();
  await expect(stack.getByRole("article")).toHaveAccessibleName(/第 6/);
  await stack.press("ArrowRight");
  await expect(stack.getByRole("article")).toHaveAccessibleName(/第 1/);
  await page.locator("#basic").getByRole("button", { name: "循环" }).click();
  await page.setViewportSize({ width: 375, height: 840 });
  await stack.press("End");
  await expect(stack.getByRole("article")).toHaveAccessibleName(/第 6/);
  await expect(stack.getByRole("button")).toHaveCount(0);
  await expect
    .poll(() => stack.evaluate((el) => el.scrollWidth - el.clientWidth))
    .toBeLessThanOrEqual(1);
  await expect(stack.locator("[data-issue-strip] [data-issue-ref]").first()).toBeHidden();
});
test("悬停期间保持当前问题，移出后自动轮播", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/components/agent-issue-stack");
  const stack = page.locator(panel);
  await stack.hover();
  await expect(stack.locator("[aria-live=polite]")).toBeAttached();
  const current = stack.getByRole("article");
  const before = await current.getAttribute("aria-label");
  await page.mouse.move(1, 1);
  await expect(current).not.toHaveAccessibleName(before!, { timeout: 6500 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(stack.locator("[aria-live=polite]")).toBeAttached();
});
