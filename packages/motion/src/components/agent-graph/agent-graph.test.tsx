import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AgentGraph, type AgentGraphData, type GraphCall, type GraphNode } from "../../index.js";

afterEach(cleanup);

const nodes: GraphNode[] = [
  { id: "a", name: "编辑", kind: "agent", status: "waiting", doing: "选择文案", cost: 1.2 },
  { id: "b", name: "搜索", kind: "tool", cost: 0.3 },
];

const calls: GraphCall[] = [
  { id: "old", from: "a", to: "b", at: 0, label: "旧记录", status: "ok" },
  { id: "current", from: "a", to: "b", at: 65000, label: "新记录", status: "pending" },
];

interface RawTopology {
  actors: { uid: string; title: string; role: GraphNode["kind"]; spend?: number }[];
  events: { seq: string; src: string; dst: string; ts: number; summary?: string }[];
}

describe("AgentGraph", () => {
  it("统计时间窗口内的调用，忽略已移除端点，双向调用共享连接并支持 formatValue", () => {
    const { container, rerender } = render(
      <AgentGraph
        data={{
          nodes,
          calls: [...calls, { id: "gone", from: "a", to: "gone", at: 69000 }],
          edges: [["b", "a"]],
        }}
        now={70000}
        formatValue={(n) => `${n} 元`}
      />,
    );
    expect(screen.getByText("1.5 元")).toBeTruthy();
    expect(screen.getByRole("button", { name: /编辑 待确认，智能体.*1 次/ })).toBeTruthy();
    expect(container.querySelectorAll("[data-graph-link]")).toHaveLength(1);
    rerender(<AgentGraph data={{ nodes, calls }} now={130000} />);
    expect(screen.getByRole("button", { name: /搜索，工具.*0 次/ })).toBeTruthy();
  });

  it("支持通过 adapter 转换外部拓扑结构", () => {
    const raw: RawTopology = {
      actors: [
        { uid: "planner", title: "规划器", role: "agent", spend: 0.8 },
        { uid: "sql", title: "SQL 查询", role: "tool", spend: 0.2 },
      ],
      events: [{ seq: "e1", src: "planner", dst: "sql", ts: 68000, summary: "查询订单" }],
    };
    const adapter = (source: RawTopology): AgentGraphData => ({
      nodes: source.actors.map((actor) => ({
        id: actor.uid,
        name: actor.title,
        kind: actor.role,
        cost: actor.spend,
      })),
      calls: source.events.map((event) => ({
        id: event.seq,
        from: event.src,
        to: event.dst,
        at: event.ts,
        label: event.summary,
        status: "ok",
      })),
    });

    render(<AgentGraph data={raw} adapter={adapter} now={70000} />);
    expect(screen.getByRole("button", { name: /规划器，智能体.*1 次/ })).toBeTruthy();
    expect(screen.getByText("$1.00")).toBeTruthy();
  });

  it("缺省数据时展示空态，加载态与错误态保留标题并支持重试", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(<AgentGraph title="调用拓扑" labels={{ empty: "暂无拓扑节点" }} />);
    expect(screen.getByText("调用拓扑")).toBeTruthy();
    expect(screen.getByText("暂无拓扑节点")).toBeTruthy();

    rerender(<AgentGraph title="调用拓扑" status="loading" />);
    expect(screen.getByRole("article", { name: "调用拓扑" }).getAttribute("aria-busy")).toBe(
      "true",
    );
    expect(screen.getByText("调用拓扑")).toBeTruthy();

    rerender(<AgentGraph title="调用拓扑" status="error" error="追踪流已断开" onRetry={onRetry} />);
    expect(screen.getByRole("alert").textContent).toContain("追踪流已断开");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("从待确认入口打开详情，响应更新后 Esc 还原焦点，并支持受控选中与 labels 覆盖", async () => {
    const user = userEvent.setup();
    const changes: (GraphNode | null)[] = [];
    const selectedIds: (string | null)[] = [];
    const view = render(
      <AgentGraph
        data={{ nodes, calls }}
        now={70000}
        onSelect={(n) => changes.push(n)}
        onSelectedChange={(id) => selectedIds.push(id)}
      />,
    );
    await user.click(screen.getByRole("button", { name: /待确认：编辑/ }));
    const dialog = screen.getByRole("dialog", { name: /编辑/ });
    expect(document.activeElement).toBe(within(dialog).getByRole("button", { name: "关闭详情" }));
    expect(dialog.textContent).toContain("等待响应");
    view.rerender(
      <AgentGraph
        data={{
          nodes,
          calls: calls.map((c) => (c.id === "current" ? { ...c, status: "error", ms: 520 } : c)),
        }}
        now={70000}
        onSelect={(n) => changes.push(n)}
        onSelectedChange={(id) => selectedIds.push(id)}
      />,
    );
    expect(dialog.textContent).toContain("失败");
    await user.keyboard("{Escape}");
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: /编辑 待确认，智能体/ }),
    );
    expect(changes).toEqual([nodes[0], null]);
    expect(selectedIds).toEqual(["a", null]);

    view.rerender(
      <AgentGraph
        data={{ nodes, calls }}
        now={70000}
        selected="b"
        onSelectedChange={(id) => selectedIds.push(id)}
        labels={{ closeDetail: "Close", toolCount: (n) => `${n} tools` }}
      />,
    );
    expect(screen.getByText("1 tools")).toBeTruthy();
    expect(screen.getByRole("dialog", { name: /搜索/ })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(selectedIds.at(-1)).toBeNull();
    expect(screen.getByRole("dialog", { name: /搜索/ })).toBeTruthy();
  });

  it("移除选中节点后关闭详情，重新添加不自动打开", async () => {
    const user = userEvent.setup();
    const view = render(<AgentGraph data={{ nodes }} />);
    await user.click(screen.getByRole("button", { name: /搜索，工具/ }));
    expect(screen.getByRole("dialog")).toBeTruthy();
    view.rerender(<AgentGraph data={{ nodes: [] }} />);
    view.rerender(<AgentGraph data={{ nodes }} />);
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
