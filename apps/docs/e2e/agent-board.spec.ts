import { expect, test } from "./support/test";

const center = (el: Element) =>
  el.getBoundingClientRect().left + el.getBoundingClientRect().width / 2;

test("agent-board 连线对齐项目，审核后恢复动态并追加产出", async ({ page }) => {
  await page.setViewportSize({ width: 1361, height: 1060 });
  await page.goto("/components/agent-board");
  const demo = page.locator("#basic");
  const board = demo.locator("[data-slot=agent-board]");
  await demo.getByRole("button", { name: "暂停" }).click();
  const agents = board.getByRole("list", { name: "智能体" }).getByRole("listitem");
  const projects = board.getByRole("list", { name: "项目" }).getByRole("listitem");
  const links = board.locator("svg[data-slot=board-links]");
  await expect(links).toHaveCount(2);
  const curve = links.first().locator("path").first();
  await expect(links.first()).toBeVisible();
  const [start, end] = await curve.evaluate((el) => {
    const path = el as SVGPathElement;
    return [0, path.getTotalLength()].map(
      (d) => path.getPointAtLength(d).matrixTransform(path.getScreenCTM()!).x,
    );
  });
  expect(Math.abs(start! - (await agents.first().evaluate(center)))).toBeLessThan(1);
  expect(Math.abs(end! - (await projects.first().evaluate(center)))).toBeLessThan(1);
  const review = board.getByRole("button", { name: /审核/ });
  await review.focus();
  await page.keyboard.press("Enter");
  await expect(board.getByText("已合并结算服务迁移", { exact: true })).toBeVisible();
  await expect(board.getByText(/#603/)).toBeVisible();
  await expect(review).toHaveCount(0);
  await demo.getByRole("button", { name: "重置" }).click();
  await expect(review).toBeVisible();
});

test("agent-board 窄屏隐藏连线并保留完整审批操作", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/components/agent-board");
  const board = page.locator("#basic [data-slot=agent-board]");
  await expect(board.locator("[data-slot=board-links]:visible")).toHaveCount(0);
  const rows = await board
    .getByRole("list", { name: "项目" })
    .getByRole("listitem")
    .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().top));
  expect(new Set(rows).size).toBe(4);
  expect(await board.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  await board.getByRole("button", { name: /审核/ }).click();
  await expect(board.getByText("已合并结算服务迁移", { exact: true })).toBeVisible();
  expect(await board.evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0);
});
