import { expect, test } from "./support/test";

test("交接泳道：点击任务与泳道打开顶层浮层，并可就地批准推进至已完成", async ({ page }) => {
  await page.goto("/components/handoff-swimlanes#basic");
  const block = page.locator("#basic [data-slot=handoff-swimlanes]");
  await expect(block.getByRole("heading", { name: "发布账单精度修复" })).toBeVisible();
  await expect(block.getByText("4 / 6", { exact: true })).toBeVisible();
  await expect(block.getByText("等待审批", { exact: true })).toBeVisible();

  // 打开任务详情卡并按 Esc 归还焦点
  const codeBtn = block.getByRole("button", { name: /修复账单舍入/ });
  await codeBtn.click();
  const taskCard = page.locator("[data-slot=swim-task-card]");
  await expect(taskCard).toBeVisible();
  await expect(taskCard).toContainText("2m 40s");
  await page.keyboard.press("Escape");
  await expect(taskCard).toBeHidden();
  await expect(codeBtn).toBeFocused();

  // 打开审批门并点击批准，流程推进到 6 / 6 已完成
  await block.getByRole("button", { name: /批准生产部署/ }).click();
  await expect(taskCard).toBeVisible();
  await taskCard.getByRole("button", { name: "批准" }).click();
  await expect(block.getByText("6 / 6", { exact: true })).toBeVisible({ timeout: 5000 });
  await expect(block.getByText("已完成", { exact: true })).toBeVisible();
});

test("交接泳道：360px 窄屏自动折叠泳道文字且无横向溢出，Classic 风格正常渲染", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 900 });
  await page.goto("/components/handoff-swimlanes#basic");
  const block = page.locator("#basic [data-slot=handoff-swimlanes]");
  await expect(block.locator("[data-slot=swim-board]")).toHaveAttribute("data-compact", "true");
  expect(await block.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);

  const classic = page.locator("#classic [data-slot=handoff-swimlanes]");
  await expect(classic).toHaveAttribute("data-surface", "classic");
  await expect(classic.getByText("运行中", { exact: true })).toBeVisible();
});

test("交接泳道：桌面宽度下全部泳道与末行节点完整展示不被底部裁切", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/components/handoff-swimlanes#classic");
  for (const id of ["#basic", "#classic"]) {
    const board = page.locator(`${id} [data-slot=swim-board]`);
    await expect(board).toBeVisible();
    const overflowY = await board.evaluate((el) => el.scrollHeight - el.clientHeight);
    expect(overflowY).toBeLessThanOrEqual(1);
  }
});
