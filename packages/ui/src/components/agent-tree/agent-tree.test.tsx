import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { act } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AgentTree } from "../../index.js";
import type { AgentTreeNode } from "../../index.js";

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
    render(<AgentTree root={ROOT} now={10_000} />);

    expect(screen.getByRole("region", { name: /^智能体树/ })).toBeTruthy();
    expect(screen.getByText("Orchestrator")).toBeTruthy();
    expect(screen.getByText("Writer")).toBeTruthy();
    expect(screen.getByText("Reviewer")).toBeTruthy();
    expect(screen.getByText("数据源超时")).toBeTruthy();
    // 根分支成本 $1.75 出现在卡片折叠行与头部总计
    expect(screen.getAllByText("$1.75").length).toBeGreaterThan(0);
    expect(screen.getByText("10s")).toBeTruthy();
    expect(screen.getByText("3 个代理")).toBeTruthy();
    expect(screen.getByText("1 运行中")).toBeTruthy();
    expect(screen.getByText("1 失败")).toBeTruthy();
    expect(screen.getByText("1 已完成")).toBeTruthy();
  });

  it("折叠分支触发回调并可重新展开，按钮文本反映状态", async () => {
    const user = userEvent.setup();
    const onCollapsedChange = vi.fn<(ids: string[]) => void>();

    render(<AgentTree root={ROOT} onCollapsedChange={onCollapsedChange} />);
    await user.click(screen.getByRole("button", { name: /收起 2 个子代理/ }));

    expect(onCollapsedChange).toHaveBeenCalledWith(["orchestrator"]);
    const expander = screen.getByRole("button", { name: /\+2 个子代理/ });
    expect(expander.getAttribute("aria-expanded")).toBe("false");
    // 折叠子树保留在 DOM 中以播放高度动画，但不可聚焦
    expect(screen.getByText("Writer").closest("[inert]")).toBeTruthy();

    await user.click(expander);
    expect(onCollapsedChange).toHaveBeenCalledWith([]);
    expect(
      screen.getByRole("button", { name: /收起 2 个子代理/ }).getAttribute("aria-expanded"),
    ).toBe("true");
  });

  it("点击节点名称触发 onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn<(id: string) => void>();

    render(<AgentTree root={ROOT} onSelect={onSelect} />);
    await user.click(screen.getByRole("button", { name: "Reviewer" }));
    expect(onSelect).toHaveBeenCalledWith("reviewer");
  });

  it("点击日志 chevron 展开最近一条日志", async () => {
    const user = userEvent.setup();
    render(<AgentTree root={ROOT} />);

    const toggle = screen.getByRole("button", { name: "Orchestrator的最近日志" });
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    await user.click(toggle);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByText(/已派发 2 个子任务/)).toBeTruthy();
  });

  it("未传 now 时运行中节点的耗时每秒递增", async () => {
    vi.useFakeTimers();
    const live: AgentTreeNode = {
      id: "root",
      name: "Orchestrator",
      task: "等待子代理。",
      status: "running",
      cost: 0.1,
      started: Date.now(),
    };
    render(<AgentTree root={live} />);
    expect(screen.getByText("0s")).toBeTruthy();
    act(() => {
      vi.advanceTimersByTime(2_000);
    });
    expect(screen.getByText("2s")).toBeTruthy();
    vi.useRealTimers();
  });
});
