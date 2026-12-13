import { expect, test } from "./support/test";

test("智能体循环展示回环、步骤详情与产物,并在窄屏堆叠", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto("/components/agent-loop");
  const panel = page.locator("#basic [data-slot=agent-loop]");
  const plan = panel.getByRole("button", { name: /^Plan.*第 1/ });
  const build = panel.getByRole("button", { name: /^Build.*第 2/ });
  await expect(panel.getByRole("button", { name: /第 \d \/ 5 步/ })).toHaveCount(5);
  await expect(panel.getByRole("progressbar", { name: /Build/ })).toHaveAttribute(
    "aria-valuenow",
    "40",
  );

  await build.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("补齐无效优惠码的错误提示状态");
  await expect(dialog).toContainText("GPT-5.1 Codex");
  await expect(dialog).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(build).toBeFocused();

  await plan.focus();
  await page.keyboard.press("ArrowRight");
  await expect(build).toBeFocused();

  await panel.getByRole("button", { name: /QA 回到 Build，2 次/ }).click();
  await expect(dialog).toContainText("375px 下支付按钮压住页脚");
  await page.keyboard.press("Escape");
  await panel.getByRole("button", { name: /Build log.*通过/ }).click();
  await expect(dialog).toContainText("built in 3.8s");
  await page.keyboard.press("Escape");

  await page.setViewportSize({ width: 375, height: 850 });
  const planBox = (await plan.boundingBox())!;
  const buildBox = (await build.boundingBox())!;
  expect(buildBox.y).toBeGreaterThan(planBox.y);
  await expect(panel.getByRole("button", { name: /QA 回到 Build，2 次/ })).toBeVisible();
  expect(await panel.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
});
