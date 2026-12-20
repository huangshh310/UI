import { expect, test } from "./support/test";
test("delegate-board 拖动、退回和自动分配", async ({ page }) => {
  await page.goto("/components/delegate-board");
  const board = page.locator("#basic [data-slot=delegate-board]");
  const task = board.getByRole("button", { name: /撰写版本发布说明/ });
  const writer = board.getByRole("list", { name: "Writer" });
  await task.dragTo(board.getByText("Writer", { exact: true }));
  await expect(writer.getByText("撰写版本发布说明")).toBeVisible();
  await task.dragTo(board.getByRole("region", { name: /待分配/ }));
  await expect(writer.getByText("撰写版本发布说明")).toHaveCount(0);
  await board.getByRole("switch").click();
  await expect(writer.getByText("撰写版本发布说明")).toBeVisible();
});
