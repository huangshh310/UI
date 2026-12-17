import { expect, test } from "./support/test";

test("安全护栏漏斗：点击阶段切换样本与构成拆解且高度零跳动，脱敏原文不进入 DOM", async ({
  page,
}) => {
  await page.goto("/components/guardrail-funnel#basic");
  const block = page.locator("#basic [data-slot=guardrail-funnel]");
  await expect(block.getByRole("heading", { name: "安全护栏" })).toBeVisible();
  await expect(block.getByText("超出 ¥500 自动退款限额")).toBeVisible();

  const initialHeight = (await block.boundingBox())!.height;

  await block.getByRole("option", { name: /敏感信息脱敏/ }).click();
  await expect(block.getByText("•••• •••• •••• 4242")).toBeVisible();
  expect(await block.textContent()).not.toContain("6222-0210-8812-4242");
  const piiHeight = (await block.boundingBox())!.height;
  expect(Math.abs(piiHeight - initialHeight)).toBeLessThanOrEqual(2);

  await block.getByRole("option", { name: /最终送达/ }).click();
  await expect(block.getByText("原样放行")).toBeVisible();
  const deliveredHeight = (await block.boundingBox())!.height;
  expect(Math.abs(deliveredHeight - initialHeight)).toBeLessThanOrEqual(2);
});

test("安全护栏漏斗：键盘游走预览、单次放行与时间范围切换", async ({ page }) => {
  await page.goto("/components/guardrail-funnel#basic");
  const block = page.locator("#basic [data-slot=guardrail-funnel]");

  const listbox = block.getByRole("listbox");
  await listbox.focus();
  await page.keyboard.press("ArrowDown");
  await expect(block.getByText("系统提示词泄露")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(block.getByText("超出 ¥500 自动退款限额")).toBeVisible();

  await block.getByRole("button", { name: "单次放行" }).first().click();
  await expect(block.getByText("已由你放行", { exact: true })).toBeVisible();
  await expect(block.locator("output")).toContainText("已由你放行");

  await block.getByRole("radio", { name: "1h" }).click();
  await expect(block.getByRole("radio", { name: "1h" })).toHaveAttribute("aria-checked", "true");
  await expect(block.getByText("821")).toBeVisible();
});

test("安全护栏漏斗：窄屏无横向溢出且自动隐藏次要时间与说明，Classic 风格可见", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 900 });
  await page.goto("/components/guardrail-funnel#basic");
  const block = page.locator("#basic [data-slot=guardrail-funnel]");
  await expect(block.getByText("超出 ¥500 自动退款限额")).toBeVisible();
  expect(await block.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  await expect(block.getByText("40 秒前")).toBeHidden();

  const classic = page.locator("#classic [data-slot=guardrail-funnel]");
  await expect(classic).toHaveAttribute("data-surface", "classic");
  await expect(classic.getByText("受保护分支禁止强推")).toBeVisible();
});
