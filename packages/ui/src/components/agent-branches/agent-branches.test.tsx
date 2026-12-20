import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AgentBranches, type AgentBranchesData } from "../../index.js";

afterEach(cleanup);

const runData: AgentBranchesData = {
  duration: 20,
  agents: [
    { id: "a", name: "主控", base: 100 },
    { id: "b", name: "检索", parent: "a", start: 2, summary: 25 },
    { id: "c", name: "分析", parent: "a", start: 2, summary: 50 },
    { id: "d", name: "审校", parent: "a", start: 14, end: 19 },
  ],
  tasks: [
    { id: "1", agent: "b", label: "阅读", start: 3, end: 7, tokens: 800 },
    { id: "2", agent: "c", label: "对比", start: 4, end: 12, tokens: 1000 },
  ],
};

const usage = (name: string) => screen.getByRole("meter", { name }).getAttribute("value");

describe("AgentBranches", () => {
  it("按进度累计消耗，主控只接收已完成分支的摘要", () => {
    render(<AgentBranches data={runData} defaultPlaying={false} window={20} defaultTime={8} />);
    expect(usage("主控")).toBe("125");
    expect(usage("分析")).toBe("500");
    expect(screen.getByRole("button", { name: "检索，已完成" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: /审校/ })).toBeNull();
    expect(screen.getAllByRole("button", { name: /检索/ })).toHaveLength(1);
  });

  it("汇合后复用轨道，超额保留实际用量并支持自定义 formatValue", () => {
    render(
      <AgentBranches
        data={runData}
        defaultPlaying={false}
        window={20}
        contextLimit={900}
        defaultTime={16}
        formatValue={(n) => `${n}t`}
      />,
    );
    expect(usage("主控")).toBe("175");
    expect(screen.getByRole("meter", { name: "分析" }).getAttribute("aria-valuetext")).toMatch(
      /1000t.*超出/,
    );
    expect(screen.getByRole("button", { name: /审校/ }).style.top).toBe(
      screen.getByRole("button", { name: /检索/ }).style.top,
    );
  });

  it("支持 adapter 转换任意业务结构并覆盖 labels", () => {
    interface RawTrace {
      total_sec: number;
      workers: { uid: string; title: string; parent_uid?: string; started_at?: number }[];
      spans: {
        span_id: string;
        worker_uid: string;
        op: string;
        from: number;
        to: number;
        tok: number;
      }[];
    }
    const trace: RawTrace = {
      total_sec: 12,
      workers: [
        { uid: "root", title: "Orchestrator" },
        { uid: "sub", title: "Fetcher", parent_uid: "root", started_at: 2 },
      ],
      spans: [{ span_id: "s1", worker_uid: "sub", op: "Fetch", from: 2, to: 8, tok: 4000 }],
    };
    const adapter = (source: RawTrace): AgentBranchesData => ({
      duration: source.total_sec,
      agents: source.workers.map((w) => ({
        id: w.uid,
        name: w.title,
        parent: w.parent_uid,
        start: w.started_at,
      })),
      tasks: source.spans.map((s) => ({
        id: s.span_id,
        agent: s.worker_uid,
        label: s.op,
        start: s.from,
        end: s.to,
        tokens: s.tok,
      })),
    });

    render(
      <AgentBranches
        title="Trace Replay"
        data={trace}
        adapter={adapter}
        defaultPlaying={false}
        defaultTime={6}
        labels={{ contextHeading: "Context", play: "Play run" }}
      />,
    );
    expect(screen.getByText("Trace Replay")).toBeTruthy();
    expect(screen.getByText("Context")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Play run" })).toBeTruthy();
  });

  it("支持受控播放、受控时间与受控高亮分支", async () => {
    const user = userEvent.setup();
    const onPlayingChange = vi.fn<(playing: boolean) => void>();
    const onSelectedAgentChange = vi.fn<(id: string | null) => void>();
    render(
      <AgentBranches
        data={runData}
        window={20}
        time={8}
        playing={false}
        onPlayingChange={onPlayingChange}
        selectedAgentId="c"
        onSelectedAgentChange={onSelectedAgentChange}
      />,
    );
    const analysisButton = screen.getByRole("button", { name: /分析/ });
    expect(analysisButton.getAttribute("aria-pressed")).toBe("true");
    await user.click(analysisButton);
    expect(onSelectedAgentChange).toHaveBeenCalledWith(null);

    await user.click(screen.getByRole("button", { name: "播放" }));
    expect(onPlayingChange).toHaveBeenCalledWith(true);
  });

  it("同一分支支持非受控键盘选中和取消，暂停时仍能查看", async () => {
    const user = userEvent.setup();
    render(<AgentBranches data={runData} defaultPlaying={false} window={20} defaultTime={8} />);
    const button = screen.getByRole("button", { name: /分析/ });
    button.focus();
    await user.keyboard("{Enter}");
    expect(button.getAttribute("aria-pressed")).toBe("true");
    await user.keyboard(" ");
    expect(button.getAttribute("aria-pressed")).toBe("false");
  });

  it("在加载、空态与错误态下保持标题可见，并支持 onRetry 重试", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { container, rerender } = render(<AgentBranches title="调研回放" status="loading" />);
    expect(screen.getByText("调研回放")).toBeTruthy();
    expect(container.querySelector('[data-slot="agent-branches"]')?.getAttribute("aria-busy")).toBe(
      "true",
    );

    rerender(<AgentBranches title="调研回放" data={{ agents: [], tasks: runData.tasks }} />);
    expect(screen.getByText("调研回放")).toBeTruthy();
    expect(screen.getByText("暂无运行记录")).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();

    rerender(
      <AgentBranches title="调研回放" status="error" error="轨迹读取失败" onRetry={onRetry} />,
    );
    expect(screen.getByRole("alert").textContent).toContain("轨迹读取失败");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
