import { expect, test } from "./support/test";

test("decision-card 在窄屏完成三个决策后恢复聊天输入焦点", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 860 });
  await page.goto("/components/decision-card");
  const demo = page.locator("#basic");
  const card = demo.locator('[data-slot="decision-card"]');
  const next = card.getByRole("button", { name: "Next decision" });
  await next.click();
  await expect(next).toBeFocused();
  const tiles = card.getByRole("option");
  const [first, second] = await tiles.evaluateAll((items) =>
    items.map((item) => item.getBoundingClientRect().toJSON()),
  );
  expect(second.top).toBeGreaterThanOrEqual(first.bottom);
  await page.keyboard.press("Escape");
  await expect(card.getByRole("button", { name: "Show" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(card.getByRole("option", { name: /Setup checklist/ })).toBeFocused();
  await page.keyboard.press("2");
  await expect(card.getByRole("option", { name: "Approve" })).toBeFocused();
  await page.keyboard.press("Enter");
  await page.keyboard.press("5");
  await expect(card.getByRole("textbox")).toBeFocused();
  await page.keyboard.type("2 separate queues");
  await page.keyboard.press("Enter");
  await expect(card).toHaveCount(0);
  await expect(demo.locator("textarea")).toBeFocused();
  await expect(demo.getByText("2 separate queues · Ingest pipeline")).toBeVisible();
  await demo.getByRole("button", { name: "Restart decisions" }).click();
  await expect(card.getByRole("option", { name: /Kafka/ })).toBeVisible();
});
