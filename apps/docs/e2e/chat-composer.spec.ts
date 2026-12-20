import { expect, test } from "./support/test";

const path = "/components/chat-composer#chat-composer-basic";
const selector = "#chat-composer-basic [data-slot=chat-composer]";

test("对话输入框在桌面保持完整宽度，精简版隐藏底栏", async ({ page }) => {
  await page.goto(path);
  const card = page.locator(selector);
  await expect(card).toBeVisible();
  expect((await card.boundingBox())!.width).toBeCloseTo(680, 0);
  expect((await card.boundingBox())!.height).toBeCloseTo(172, 0);
  await expect(page.locator("#chat-composer-minimal [data-slot=chat-composer]")).toBeVisible();
  await expect(page.locator("#chat-composer-minimal [data-slot=composer-foot]")).toHaveCount(0);
  await card.locator("[data-slot=composer-write]").click({ position: { x: 300, y: 94 } });
  await expect(card.getByRole("textbox")).toBeFocused();
  await card.getByRole("button", { name: "添加附件" }).click();
  await page.getByRole("menuitem", { name: /在文件夹中工作/ }).click();
  await page.getByRole("option", { name: "Research" }).click();
  await expect(card.getByRole("button", { name: "Research" })).toBeVisible();
});
test("窄屏下模型与审批互不遮挡，听写保留草稿", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(path);
  const card = page.locator(selector);
  await card.getByRole("button", { name: "Auto" }).press("ArrowDown");
  await page.getByRole("listbox").press("End");
  await page.keyboard.press("Enter");
  const model = card.getByRole("button", { name: "Flash Mini" });
  await expect(model).toBeVisible();
  const approval = card.getByRole("button", { name: "请求批准" });
  const pos = (await approval.boundingBox())!;
  expect((await model.boundingBox())!.x).toBeGreaterThanOrEqual(pos.x + pos.width);
  await approval.click();
  await page.getByRole("option", { name: /代我批准/ }).click();
  await expect(card.getByRole("button", { name: "代我批准" })).toBeVisible();
  const field = card.getByRole("textbox");
  await field.fill("草稿");
  await card.getByRole("button", { name: "语音输入" }).click();
  await expect(card.locator("[data-slot=composer-heard]")).toContainText("草稿");
  expect(await card.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  await page.keyboard.press("Escape");
  await expect(field).toHaveValue("草稿");
  await expect(field).toBeFocused();
});
