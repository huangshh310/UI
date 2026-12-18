import { expect, test } from "@playwright/test";

test("Rate Limit Planner：超限一键挪移、单步撤销、键盘微调与参数弹层", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/components/rate-limit-planner");

  const card = page.locator('[data-slot="rate-limit-planner"]').first();
  await expect(card).toBeVisible();
  await expect(card.getByTestId("rate-limit-badge")).toContainText("超出上限");

  const fixBtn = card.locator('[data-slot="rate-limit-planner-fix"]');
  await fixBtn.hover();
  await expect(card.locator('[data-slot="rate-limit-planner-preview-curve"]')).toBeVisible();
  await fixBtn.click();
  await expect(card.getByTestId("rate-limit-badge")).not.toContainText("超出上限");

  await card.getByRole("button", { name: "撤销" }).click();
  await expect(card.getByTestId("rate-limit-badge")).toContainText("超出上限");

  const bar = card.getByRole("slider", { name: "报告生成" });
  const beforeNow = await bar.getAttribute("aria-valuenow");
  await bar.focus();
  await bar.press("ArrowRight");
  expect(Number(await bar.getAttribute("aria-valuenow"))).toBe(Number(beforeNow) + 15);

  await card.getByRole("button", { name: "编辑 报告生成" }).click({ force: true });
  const dialog = card.getByRole("dialog", { name: "编辑 报告生成" });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "完成" }).click();
  await expect(dialog).toBeHidden();
});

test("Rate Limit Planner：多池分流、多维限流、扩容模拟与 360px 窄屏无横向溢出", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/components/rate-limit-planner");

  const extCard = page
    .locator('[data-slot="rate-limit-planner"]')
    .filter({ hasText: "多池与多维限流调度台" })
    .first();
  await expect(extCard).toBeVisible();
  await expect(extCard.getByTestId("rate-limit-badge")).toContainText("超出上限");

  await extCard.getByRole("button", { name: "1.5×" }).click();
  await expect(extCard.getByTestId("rate-limit-badge")).not.toContainText("超出上限");

  await extCard.getByRole("button", { name: "1×" }).click();
  await extCard.getByRole("button", { name: "转至 OpenAI Tier 4" }).click();
  await expect(extCard.getByTestId("rate-limit-badge")).not.toContainText("超出上限");

  await extCard.getByRole("button", { name: "周末" }).click();
  await expect(extCard.getByRole("slider", { name: "周末全量重建" })).toBeVisible();

  await page.setViewportSize({ width: 360, height: 840 });
  const allCards = page.locator('[data-slot="rate-limit-planner"]');
  const count = await allCards.count();
  for (let i = 0; i < count; i += 1) {
    const item = allCards.nth(i);
    expect(await item.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  }
});
