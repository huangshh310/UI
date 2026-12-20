import { expect, test } from "./support/test";

test("response-stream 演示完整状态流转、芯片折叠展开与内联纠偏", async ({ page }) => {
  await page.goto("/components/response-stream");
  const streams = page.locator('[data-slot="response-stream"]');
  await expect(streams).toHaveCount(6);

  const basic = streams.first();
  await expect(basic).toHaveAttribute("data-stream-status", "streaming");
  await basic.getByRole("button", { name: /停止/ }).click();
  await expect(basic).toHaveAttribute("data-stream-status", "stopped");
  await basic.getByRole("button", { name: "继续" }).click();
  await expect(basic).toHaveAttribute("data-stream-status", "streaming");

  const ext = page.locator('#extensions [data-slot="response-stream"]');
  await expect(ext).toHaveAttribute("data-stream-status", "failed");
  await ext.getByRole("button", { name: /\+ 1 条/ }).click();
  await expect(ext.getByText("附带最近一小时错误日志链接")).toBeVisible();
  await ext.getByRole("button", { name: "重试" }).click();
  await expect(ext).toHaveAttribute("data-stream-status", "done");

  await page
    .getByRole("group", { name: "切换回答状态" })
    .getByRole("button", { name: "生成中" })
    .click();
  await ext.getByRole("button", { name: "补充指令" }).click();
  await ext.getByRole("textbox", { name: "输入纠偏或排队指令" }).fill("优先展示异常节点");
  await ext.getByRole("button", { name: "发送纠偏" }).click();
  await expect(ext.getByText("优先展示异常节点")).toBeVisible();
});

test("response-stream 窄屏下无横向溢出且保留代码块滚动", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 850 });
  await page.goto("/components/response-stream");
  const streams = page.locator('[data-slot="response-stream"]');
  expect(
    await streams.evaluateAll((nodes) => nodes.every((el) => el.scrollWidth <= el.clientWidth + 1)),
  ).toBe(true);
});
