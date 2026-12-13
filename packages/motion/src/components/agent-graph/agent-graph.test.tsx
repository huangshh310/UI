import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { AgentGraph, type GraphNode, type GraphCall } from "../../index.js";

afterEach(cleanup);
const nodes: GraphNode[] = [
  { id: "a", name: "编辑", kind: "agent", status: "waiting", doing: "选择文案", cost: 1.2 },
  { id: "b", name: "搜索", kind: "tool", cost: 0.3 },
];
const calls: GraphCall[] = [
  { id: "old", from: "a", to: "b", at: 0, label: "旧记录", status: "ok" },
  { id: "current", from: "a", to: "b", at: 65000, label: "新记录", status: "pending" },
];
describe("AgentGraph", () => {
  it("统计时间窗口内的调用，忽略已移除的端点，双向调用共享连接", () => {
    const { container, rerender } = render(
      <AgentGraph
        nodes={nodes}
        now={70000}
        calls={[...calls, { id: "gone", from: "a", to: "gone", at: 69000 }]}
        edges={[["b", "a"]]}
        formatCost={(n) => n + " 元"}
      />,
    );
    expect(screen.getByText("1.5 元")).toBeTruthy();
    expect(screen.getByRole("button", { name: /编辑 待确认，智能体.*1 次/ })).toBeTruthy();
    expect(container.querySelectorAll("[data-graph-link]")).toHaveLength(1);
    rerender(<AgentGraph nodes={nodes} calls={calls} now={130000} />);
    expect(screen.getByRole("button", { name: /搜索，工具.*0 次/ })).toBeTruthy();
  });
  it("从待确认入口打开实时详情，响应更新后 Esc 还原焦点", async () => {
    const user = userEvent.setup();
    const changes: (GraphNode | null)[] = [];
    const props = { nodes, now: 70000, onSelect: (n: GraphNode | null) => changes.push(n) };
    const view = render(<AgentGraph {...props} calls={calls} />);
    await user.click(screen.getByRole("button", { name: /待确认：编辑/ }));
    const dialog = screen.getByRole("dialog", { name: /编辑/ });
    expect(document.activeElement).toBe(within(dialog).getByRole("button", { name: "关闭详情" }));
    expect(dialog.textContent).toContain("等待响应");
    view.rerender(
      <AgentGraph {...props} calls={calls.map((c) => ({ ...c, status: "error", ms: 520 }))} />,
    );
    expect(dialog.textContent).toContain("失败");
    await user.keyboard("{Escape}");
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: /编辑 待确认，智能体/ }),
    );
    expect(changes).toEqual([nodes[0], null]);
  });
  it("移除选中节点后关闭详情，重新添加不自动打开", async () => {
    const user = userEvent.setup();
    const view = render(<AgentGraph nodes={nodes} />);
    await user.click(screen.getByRole("button", { name: /搜索，工具/ }));
    expect(screen.getByRole("dialog")).toBeTruthy();
    view.rerender(<AgentGraph nodes={[]} />);
    view.rerender(<AgentGraph nodes={nodes} />);
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
