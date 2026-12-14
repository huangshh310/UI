import { cleanup, render, screen, within, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { DelegateBoard } from "../../index.js";
const agents = [
  { id: "a", name: "Alice", rate: 1, current: 15 },
  { id: "b", name: "Bob", rate: 2 },
];
const tasks = [
  { id: "x", title: "Write", estimate: 10 },
  { id: "y", title: "Review", estimate: 3, agentId: "b" },
];
afterEach(cleanup);
describe("DelegateBoard", () => {
  it("手动指派、改派和退回更新费用与队列", async () => {
    const user = userEvent.setup();
    render(<DelegateBoard agents={agents} tasks={tasks} now={0} />);
    screen.getByRole("button", { name: /Write/ }).focus();
    await user.keyboard("{Enter}{ArrowDown}{Enter}");
    const queue = screen.getByRole("list", { name: "Bob" });
    expect(within(queue).getByText("Write")).toBeTruthy();
    expect(screen.getByText("$41.00 in queues")).toBeTruthy();
    await user.keyboard("1");
    expect(within(screen.getByRole("list", { name: "Alice" })).getByText("Write")).toBeTruthy();
    await user.keyboard("{Enter}{ArrowUp}{Enter}");
    expect(screen.getByText("$21.00 in queues")).toBeTruthy();
  });
  it("自动选择最早空闲者，受控模式由外部更新任务", async () => {
    const moves: string[] = [];
    render(
      <DelegateBoard
        agents={agents}
        tasks={tasks}
        defaultMode="auto"
        onAssign={(task, agent) => moves.push(task + agent)}
      />,
    );
    await waitFor(() => expect(moves).toEqual(["xb"]), { timeout: 2000 });
    expect(screen.getByText("$21.00 in queues")).toBeTruthy();
  });
});
