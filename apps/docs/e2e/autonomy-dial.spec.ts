import { expect, test } from "./support/test";

test("自主度旋钮：切换档位与锁定操作会实时更新两组计数，键盘方向键可切换档位", async ({ page }) => {
  await page.goto("/components/autonomy-dial");
  const card = page.locator('#basic [data-slot="autonomy-dial"]');
  await expect(card).toBeVisible();

  const autoSection = card.getByRole("group", { name: /自主执行/ });
  const askSection = card.getByRole("group", { name: /先询问你/ });
  await expect(autoSection.getByRole("listitem")).toHaveCount(2);
  await expect(askSection.getByRole("listitem")).toHaveCount(4);

  const fullAuto = card.getByRole("radio", { name: "全自动" });
  await card.locator('[data-slot="autonomy-level"][data-level="2"]').click();
  await expect(fullAuto).toBeChecked();
  await expect(autoSection.getByRole("listitem")).toHaveCount(5);
  await expect(askSection.getByRole("listitem")).toHaveCount(1);

  await card.getByRole("button", { name: /发起付款：已锁定为始终询问/ }).click();
  await expect(autoSection.getByRole("listitem")).toHaveCount(6);
  await expect(askSection.getByText("所有操作均由智能体自主执行")).toBeVisible();

  await fullAuto.focus();
  await page.keyboard.press("Home");
  await expect(card.getByRole("radio", { name: "始终询问" })).toBeChecked();
  await expect(autoSection.getByText("所有操作均会先向你确认")).toBeVisible();
  await expect(askSection.getByRole("listitem")).toHaveCount(6);
});

test("自主度旋钮：宽屏显示明细行，窄于 340px 容器隐藏明细行且不产生横向溢出", async ({ page }) => {
  await page.setViewportSize({ width: 960, height: 820 });
  await page.goto("/components/autonomy-dial");
  const card = page.locator('#details [data-slot="autonomy-dial"]');
  await expect(card).toBeVisible();
  const detail = card.locator('[data-slot="autonomy-detail"]').first();
  await expect(detail).toBeVisible();

  await page.setViewportSize({ width: 320, height: 820 });
  const box = await card.boundingBox();
  expect(box!.width).toBeLessThanOrEqual(320);
  await expect(detail).toBeHidden();
});
