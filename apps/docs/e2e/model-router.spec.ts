import { expect, test } from "./support/test";

test("Model Router：策略切换成本对比、悬停联动、回退规则修改与异步部署", async ({ page }) => {
  await page.goto("/components/model-router#basic");

  const root = page.locator("#basic [data-slot=model-router]");
  await expect(root).toBeVisible();
  await expect(root.locator("[data-slot=model-router-price]")).toContainText("$0.0046");
  await expect(root.getByRole("button", { name: "部署策略" })).toHaveAttribute(
    "aria-disabled",
    "true",
  );

  // 切换至成本优先，综合成本下降 -44% 且撤销按钮出现
  await root.getByRole("radio", { name: "成本优先" }).click();
  await expect(root.locator("[data-slot=model-router-price]")).toContainText("$0.0026");
  await expect(root.locator("[data-slot=model-router-delta]")).toContainText("-44%");

  // 悬停首行路由，流向图与表格进入联动高亮
  const firstRow = root.locator("[data-slot=model-router-table] tbody tr").first();
  await firstRow.hover();
  await expect(root.locator("[data-slot=model-router-flow]")).toHaveAttribute("data-hover", "true");
  await expect(firstRow).toHaveAttribute("data-on", "true");

  // 打开故障模型菜单并切换为 Gemini 3 Flash
  await root.getByRole("button", { name: /当故障模型失败时/ }).click();
  await root.getByRole("option", { name: /Gemini 3 Flash/ }).click();
  await expect(root.getByRole("button", { name: /当故障模型失败时/ })).toContainText(
    "Gemini 3 Flash",
  );

  // 撤销恢复线上态并归还焦点至部署按钮
  await root.getByRole("button", { name: "撤销" }).click();
  const deployBtn = root.getByRole("button", { name: "部署策略" });
  await expect(deployBtn).toBeFocused();
  await expect(deployBtn).toHaveAttribute("aria-disabled", "true");

  // 切换至质量优先并点击部署，等待异步完成版本号升级至 v15
  await root.getByRole("radio", { name: "质量优先" }).click();
  await expect(root.locator("[data-slot=model-router-delta]")).toContainText("+92%");
  await deployBtn.click();
  await expect(root.locator("[data-slot=model-router-foot]")).toContainText("v15", {
    timeout: 4000,
  });
});

test("Model Router：Classic 风格与 360px 移动端响应折叠无横向溢出", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 900 });
  await page.goto("/components/model-router#classic");

  const classic = page.locator("#classic [data-slot=model-router]");
  await expect(classic).toHaveAttribute("data-surface", "classic");
  await expect(classic.getByRole("columnheader", { name: "p95" })).toHaveCount(0);
  expect(await classic.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
});
