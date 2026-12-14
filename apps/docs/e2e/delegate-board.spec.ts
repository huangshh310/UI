import { expect, test } from "./support/test";
test("delegate-board 拖动、退回和自动分配", async ({ page }) => {
  await page.goto("/components/delegate-board");
  const board = page.locator("#basic [data-slot=delegate-board]");
  const task = board.getByRole("button", { name: /Write release notes/ });
  const writer = board.getByRole("list", { name: "Writer" });
  await task.dragTo(board.getByText("Writer", { exact: true }));
  await expect(writer.getByText("Write release notes")).toBeVisible();
  await task.dragTo(board.getByRole("region", { name: "Unassigned" }));
  await expect(writer.getByText("Write release notes")).toHaveCount(0);
  await board.getByRole("switch").click();
  await expect(writer.getByText("Write release notes")).toBeVisible();
});
