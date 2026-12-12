import { expect, test } from "./support/test";

test("共识图在不同数量的两列之间对齐，窄屏保留每个选择", async ({ page }) => {
  await page.setViewportSize({ width: 1361, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/components/agent-consensus");
  const card = page.locator("#basic [data-slot=agent-consensus]");
  await expect(card.getByRole("status")).toHaveText("4/5 赞同");
  const lines = card.locator("[data-slot=consensus-lines]");
  await expect(lines).toBeVisible();
  const delta = await lines
    .locator("path")
    .last()
    .evaluate((el) => {
      const path = el as SVGPathElement;
      const target = el
        .closest("section")!
        .querySelector("[data-consensus=true]")!
        .getBoundingClientRect();
      const point = path
        .getPointAtLength(path.getTotalLength())
        .matrixTransform(path.getScreenCTM()!);
      return [Math.abs(point.x - target.left), Math.abs(point.y - target.top - target.height / 2)];
    });
  expect(delta[0]).toBeLessThan(1);
  expect(delta[1]).toBeLessThan(12);
  await page.setViewportSize({ width: 375, height: 900 });
  await expect(lines).toBeHidden();
  await expect(
    card.getByRole("list", { name: "智能体" }).getByText("现有关系数据库"),
  ).toBeVisible();
  await expect(card.getByRole("list", { name: "异议" })).toContainText("客户事件");
  expect(await card.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
});
