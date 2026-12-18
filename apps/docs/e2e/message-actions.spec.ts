import { expect, test } from "./support/test";

test("消息操作栏：复制、重新生成切换版本、按版本隔离投票、点踩反馈与朗读均衡器", async ({
  page,
}) => {
  await page.goto("/components/message-actions#basic");
  const root = page.locator("#basic [data-slot=message-actions]");
  const textBox = page.locator("#basic [data-slot=message-version-text]");
  await expect(root).toBeVisible();
  await expect(textBox).toContainText("2.4 版本新增共享工作区");

  // 1. 复制
  await root.getByRole("button", { name: "复制回复" }).click();
  await expect(root.getByRole("button", { name: "已复制" })).toBeVisible();

  // 2. 重新生成并展开版本切换器，正文更新且按版本隔离投票
  await root.getByRole("button", { name: "重新生成" }).click();
  const prevBtn = root.getByRole("button", { name: "上一版本" });
  const nextBtn = root.getByRole("button", { name: "下一版本" });
  await expect(prevBtn).toBeEnabled({ timeout: 3000 });
  await expect(nextBtn).toBeDisabled();
  await expect(textBox).toContainText("共享工作区已随 2.4 正式开放");

  const goodBtn = root.getByRole("button", { name: "赞同回复" });
  await goodBtn.click();
  await expect(goodBtn).toHaveAttribute("aria-pressed", "true");

  await prevBtn.click();
  await expect(prevBtn).toBeDisabled();
  await expect(goodBtn).toHaveAttribute("aria-pressed", "false");
  await expect(textBox).toContainText("2.4 版本新增共享工作区");

  // 3. 点踩展开原因面板、单选互斥、其他输入框提交与 Esc 归还焦点
  const badBtn = root.getByRole("button", { name: "不满意回复" });
  await badBtn.click();
  await expect(badBtn).toHaveAttribute("aria-expanded", "true");

  const sendBtn = root.getByRole("button", { name: "发送", exact: true });
  await expect(sendBtn).toBeDisabled();
  await root.getByRole("button", { name: "不准确", exact: true }).click();
  await expect(sendBtn).toBeEnabled();
  await root.getByRole("button", { name: "其他", exact: true }).click();
  await expect(sendBtn).toBeDisabled();

  const input = root.getByRole("textbox", { name: "补充原因" });
  await input.fill("需要补充升级前备份步骤");
  await expect(sendBtn).toBeEnabled();
  await sendBtn.click();
  await expect(root.locator("[data-slot=message-feedback-thanks]")).toContainText("感谢反馈");
  await expect(badBtn).toHaveAttribute("aria-expanded", "false", { timeout: 3000 });

  await badBtn.click();
  await badBtn.click();
  await expect(badBtn).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(badBtn).toHaveAttribute("aria-expanded", "false");
  await expect(badBtn).toBeFocused();

  // 4. 朗读切换 4 柱均衡器与停止
  await root.getByRole("button", { name: "朗读回复" }).click();
  const stopBtn = root.getByRole("button", { name: "停止朗读" });
  await expect(stopBtn).toHaveAttribute("aria-pressed", "true");
  await expect(root.locator("[data-slot=message-eq-bar]")).toHaveCount(4);
  await stopBtn.click();
  await expect(root.getByRole("button", { name: "朗读回复" })).toHaveAttribute(
    "aria-pressed",
    "false",
  );
});

test("消息操作栏：Classic 风格扩展按钮与 360px 窄屏无横向溢出", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 900 });
  await page.goto("/components/message-actions#classic");

  const classic = page.locator("#classic [data-slot=message-actions]");
  await expect(classic).toHaveAttribute("data-surface", "classic");
  await expect(classic.getByRole("button", { name: "上一版本" })).toBeVisible();

  await classic.getByRole("button", { name: "分享这条回复" }).click();
  await expect(classic.getByRole("button", { name: "已复制分享链接" })).toBeVisible();

  await classic.getByRole("button", { name: "不满意回复" }).click();
  await expect(classic.getByRole("button", { name: "发送", exact: true })).toBeVisible();
  expect(await classic.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
});
