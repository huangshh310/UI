import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { act } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AgentTree, type AgentTreeNode } from "../../index.js";

afterEach(cleanup);

const ROOT: AgentTreeNode = {
  id: "orchestrator",
  name: "Orchestrator",
  task: "拆解发布任务并分派给两个子代理。",
  model: "Opus 5.5",
  status: "running",
  cost: 1,
  started: 0,
  log: "orchestrator: 已派发 2 个子任务",
  children: [
    {
      id: "writer",
      name: "Writer",
      task: "撰写发布说明。",
      model: "GPT-5",
      status: "done",
      cost: 0.5,
      started: 0,
      ended: 8000,
      tools: 3,
    },
    {
      id: "reviewer",
      name: "Reviewer",
      task: "核对数据与引用。",
      model: "Gemini Pro",
      status: "failed",
      cost: 0.25,
      error: "数据源超时",
    },
  ],
};

describe("AgentTree", () => {
  it("渲染根节点、子代理、状态计数与分支成本合计", () => {
    render(<AgentTree data={ROOT} now={10_000} />);

    expect(screen.getByRole("article", { name: /智能体树/ })).toBeTruthy();
    expect(screen.getByText("Orchestrator")).toBeTruthy();
    expect(screen.getByText("Writer")).toBeTruthy();
    expect(screen.getByText("Reviewer")).toBeTruthy();
    expect(screen.getByText("数据源超时")).toBeTruthy();
    expect(screen.getAllByText("$1.75").length).toBeGreaterThan(0);
    expect(screen.getByText("10s")).toBeTruthy();
    expect(screen.getByText("3 个代理")).toBeTruthy();
    expect(screen.getByText("1 运行中")).toBeTruthy();
    expect(screen.getByText("1 失败")).toBeTruthy();
    expect(screen.getByText("1 已完成")).toBeTruthy();
  });

  it("折叠分支触发回调并支持受控与非受控模式", async () => {
    const user = userEvent.setup();
    const onCollapsedChange = vi.fn<(ids: string[]) => void>();

    render(<AgentTree data={ROOT} onCollapsedChange={onCollapsedChange} />);
    await user.click(screen.getByRole("button", { name: /收起 2 个子代理/ }));

    expect(onCollapsedChange).toHaveBeenCalledWith(["orchestrator"]);
    const expander = screen.getByRole("button", { name: /\+2 个子代理/ });
    expect(expander.getAttribute("aria-expanded")).toBe("false");
    expect(screen.getByText("Writer").closest("[inert]")).toBeTruthy();

    await user.click(expander);
    expect(onCollapsedChange).toHaveBeenCalledWith([]);
    expect(
      screen.getByRole("button", { name: /收起 2 个子代理/ }).getAttribute("aria-expanded"),
    ).toBe("true");
  });

  it("点击节点名称触发 onSelect 并传出节点 ID 与完整节点数据", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn<(id: string, node: AgentTreeNode) => void>();

    render(<AgentTree data={ROOT} onSelect={onSelect} />);
    await user.click(screen.getByRole("button", { name: "Reviewer" }));
    expect(onSelect).toHaveBeenCalledWith("reviewer", ROOT.children![1]);
  });

  it("点击日志按钮展开最近日志并支持受控 expandedLogs", async () => {
    const user = userEvent.setup();
    const onExpandedLogsChange = vi.fn<(ids: string[]) => void>();
    render(
      <AgentTree
        data={ROOT}
        expandedLogs={["orchestrator"]}
        onExpandedLogsChange={onExpandedLogsChange}
      />,
    );

    const toggle = screen.getByRole("button", { name: "Orchestrator的最近日志" });
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByText(/已派发 2 个子任务/)).toBeTruthy();
    await user.click(toggle);
    expect(onExpandedLogsChange).toHaveBeenCalledWith([]);
  });

  it("未传 now 时运行中节点的耗时每秒递增", () => {
    vi.useFakeTimers();
    const live: AgentTreeNode = {
      id: "root",
      name: "Orchestrator",
      task: "等待子代理。",
      status: "running",
      cost: 0.1,
      started: Date.now(),
    };
    render(<AgentTree data={live} />);
    expect(screen.getByText("0s")).toBeTruthy();
    act(() => {
      vi.advanceTimersByTime(2_000);
    });
    expect(screen.getByText("2s")).toBeTruthy();
    vi.useRealTimers();
  });

  it("支持通过 adapter 转换自有数据结构并覆盖 labels 与 formatValue", () => {
    interface RunGraphResponse {
      rootTask: { key: string; label: string; goal: string; state: "done"; spend: number };
    }
    const response: RunGraphResponse = {
      rootTask: {
        key: "r1",
        label: "Deployer",
        goal: "Publish release",
        state: "done",
        spend: 2.5,
      },
    };
    render(
      <AgentTree
        title="Release Tree"
        crumb="Runs"
        data={response}
        adapter={(src) => ({
          id: src.rootTask.key,
          name: src.rootTask.label,
          task: src.rootTask.goal,
          status: src.rootTask.state,
          cost: src.rootTask.spend,
        })}
        formatValue={(cost) => `€${cost.toFixed(2)}`}
        labels={{
          agentCount: (count) => `${count} agents`,
          statusDone: "Completed",
        }}
      />,
    );
    expect(screen.getByText("1 agents")).toBeTruthy();
    expect(screen.getByText("1 Completed")).toBeTruthy();
    expect(screen.getAllByText("€2.50").length).toBeGreaterThan(0);
  });

  it("覆盖空态、加载态、错误态与重试回调，并在非成功态保持标题栏可见", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const view = render(<AgentTree title="发布树" />);
    expect(screen.getByText("发布树")).toBeTruthy();
    expect(screen.getByText("暂无代理数据")).toBeTruthy();

    view.rerender(<AgentTree title="发布树" status="loading" labels={{ loading: "同步树中" }} />);
    expect(view.container.querySelector("[data-slot=agent-tree]")?.getAttribute("aria-busy")).toBe(
      "true",
    );
    expect(screen.getByText("同步树中")).toBeTruthy();

    view.rerender(
      <AgentTree
        title="发布树"
        status="error"
        error="无法连接编排服务"
        onRetry={onRetry}
        labels={{ retry: "重新连接" }}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("无法连接编排服务");
    await user.click(screen.getByRole("button", { name: "重新连接" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
