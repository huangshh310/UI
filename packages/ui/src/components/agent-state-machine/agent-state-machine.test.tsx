import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AgentStateMachine,
  type AgentStateMachineData,
  type MachineState,
  type MachineTransition,
} from "../../index.js";

afterEach(cleanup);

const states: MachineState[] = [
  { id: "plan", label: "规划", visits: 12000, time: 125000, tools: [{ name: "知识库" }] },
  { id: "wait", label: "确认发布", kind: "waiting", description: "请核对版本" },
  { id: "done", label: "已发布", kind: "final" },
];

const transitions: MachineTransition[] = [
  { from: "plan", to: "wait", label: "请求审批", count: 2 },
  { from: "plan", to: "plan", label: "重试", count: 1, detail: "查询超时" },
  { from: "wait", to: "done", label: "通过" },
];

interface RawWorkflowGraph {
  activeNodeId: string;
  nodes: { key: string; name: string; stage?: MachineState["kind"]; hits?: number }[];
  links: { src: string; dst: string; event: string; times?: number }[];
}

const button = (name: RegExp) => screen.getByRole("button", { name });

describe("AgentStateMachine", () => {
  it("仅在当前等待节点显示审批，键盘打开聚焦批准，关闭后焦点回到节点", async () => {
    const user = userEvent.setup();
    const actions: string[] = [];
    const base = {
      data: { states, transitions },
      onApprove: (s: MachineState) => actions.push(s.id),
      onReject: (s: MachineState) => actions.push(`-${s.id}`),
    };
    const view = render(<AgentStateMachine {...base} current="plan" />);
    await user.click(button(/^确认发布/));
    expect(screen.queryByRole("button", { name: "批准" })).toBeNull();
    await user.keyboard("{Escape}");
    view.rerender(<AgentStateMachine {...base} current="wait" />);
    await user.keyboard("{Enter}");
    expect(document.activeElement).toBe(button(/^批准$/));
    await user.keyboard("{Enter}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(button(/^确认发布/));
    await user.keyboard(" ");
    await user.click(button(/^拒绝$/));
    expect(actions).toEqual(["wait", "-wait"]);
  });

  it("通过 adapter 转换自有状态机接口数据，支持自定义文案与计数格式", async () => {
    const user = userEvent.setup();
    const raw: RawWorkflowGraph = {
      activeNodeId: "review",
      nodes: [
        { key: "draft", name: "Draft", hits: 3 },
        { key: "review", name: "Review", stage: "waiting", hits: 1 },
      ],
      links: [{ src: "draft", dst: "review", event: "Submit", times: 3 }],
    };
    render(
      <AgentStateMachine
        title="Release Graph"
        data={raw}
        adapter={(source: RawWorkflowGraph): AgentStateMachineData => ({
          current: source.activeNodeId,
          states: source.nodes.map((n) => ({
            id: n.key,
            label: n.name,
            kind: n.stage,
            visits: n.hits,
          })),
          transitions: source.links.map((l) => ({
            from: l.src,
            to: l.dst,
            label: l.event,
            count: l.times,
          })),
        })}
        formatValue={(v) => `${v}`}
        labels={{
          totalTransitions: (count) => `${count} transitions`,
          approve: "Approve",
        }}
        onApprove={() => {}}
      />,
    );
    expect(screen.getByText("Release Graph")).toBeTruthy();
    expect(screen.getByText("3 transitions")).toBeTruthy();
    await user.click(button(/^Review/));
    expect(screen.getByRole("button", { name: "Approve" })).toBeTruthy();
  });

  it("缺失数据时进入空态，加载与错误态保持标题可见并支持重试", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const view = render(
      <AgentStateMachine title="发布状态机" labels={{ empty: "暂无状态节点" }} />,
    );
    expect(screen.getByText("发布状态机")).toBeTruthy();
    expect(screen.getByText("暂无状态节点")).toBeTruthy();

    view.rerender(<AgentStateMachine title="发布状态机" status="loading" />);
    const root = screen.getByText("发布状态机").closest('[data-slot="agent-state-machine"]');
    expect(root?.getAttribute("aria-busy")).toBe("true");
    expect(screen.getByText("加载中")).toBeTruthy();

    view.rerender(
      <AgentStateMachine
        title="发布状态机"
        status="error"
        error="状态机拉取失败"
        onRetry={onRetry}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("状态机拉取失败");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("支持受控 selected 与 onSelectedChange", async () => {
    const user = userEvent.setup();
    const onSelectedChange = vi.fn<(key: string | null) => void>();
    const view = render(
      <AgentStateMachine
        data={{ states, transitions }}
        selected="plan"
        onSelectedChange={onSelectedChange}
      />,
    );
    expect(within(screen.getByRole("dialog")).getByRole("heading", { name: "规划" })).toBeTruthy();
    await user.click(button(/^确认发布/));
    expect(onSelectedChange).toHaveBeenCalledWith("node:wait");
    expect(within(screen.getByRole("dialog")).getByRole("heading", { name: "规划" })).toBeTruthy();

    view.rerender(
      <AgentStateMachine
        data={{ states, transitions }}
        selected={null}
        onSelectedChange={onSelectedChange}
      />,
    );
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("循环按起点计算出口占比，数据更新时保留选择，移除时关闭", async () => {
    const user = userEvent.setup();
    const events: string[] = [];
    const view = render(
      <AgentStateMachine
        data={{ states, transitions }}
        onSelect={(value) =>
          events.push(value ? ("state" in value ? value.state.id : value.transition.label) : "关闭")
        }
      />,
    );
    await user.click(button(/^规划/));
    const dialog = screen.getByRole("dialog");
    expect(dialog.textContent).toContain("2 分 05 秒");
    expect(dialog.textContent).toContain("12,000");
    expect(dialog.textContent).toContain("知识库");
    await user.keyboard("{Escape}");
    await user.click(button(/重试/));
    expect(screen.getByRole("dialog").textContent).toContain("33%");
    expect(events).toEqual(["plan", "关闭", "重试"]);
    view.rerender(
      <AgentStateMachine
        data={{
          states,
          transitions: [{ ...transitions[0]!, count: 3 }, transitions[1]!],
        }}
      />,
    );
    expect(screen.getByRole("dialog").textContent).toContain("25%");
    view.rerender(<AgentStateMachine data={{ states, transitions: [] }} />);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("跳过重复标识与孤立连线，保留未连接状态，忽略非法耗时", async () => {
    const user = userEvent.setup();
    const edge = { ...transitions[0]!, id: "a" };
    render(
      <AgentStateMachine
        data={{
          states: [...states, { id: "done", label: "重复" }, { id: "x", label: "孤立", time: NaN }],
          transitions: [
            edge,
            { ...edge, label: "重复边" },
            { from: "missing", to: "plan", label: "未知" },
          ],
          current: "done",
        }}
      />,
    );
    expect(screen.queryByRole("button", { name: /重复|未知|NaN/ })).toBeNull();
    expect(screen.getByRole("status").textContent).toContain("已发布");
    await user.click(button(/^孤立/));
    expect(within(screen.getByRole("dialog")).getByText("孤立")).toBeTruthy();
    await user.click(document.body);
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
