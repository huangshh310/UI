import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AgentLoop, type AgentLoopData, type LoopSelection } from "../../index.js";

function fixture(): AgentLoopData {
  return {
    steps: [
      {
        id: "plan",
        label: "Plan",
        status: "running",
        model: "Opus 5.5",
        summary: "拆成 4 处改动",
        time: 18_000,
        tokens: 4_200,
        progress: 0.4,
      },
      { id: "build", label: "Build", status: "queued", model: "GPT-6 Sol" },
      { id: "qa", label: "QA", status: "queued", model: "Gemini 3" },
      { id: "review", label: "Review", status: "done" },
      { id: "security", label: "Security", status: "queued" },
    ],
    loops: [
      {
        from: "qa",
        to: "build",
        label: "checks failed",
        count: 2,
        reasons: ["375px 下按钮压住页脚"],
      },
      { from: "security", to: "build", count: 1 },
      { from: "build", to: "qa" },
      { from: "qa", to: "missing" },
      { from: "qa", to: "build", count: 9 },
    ],
    artifacts: [
      { id: "s1", kind: "screenshot", title: "Checkout · 375px", step: "qa", status: "pending" },
      {
        id: "l1",
        kind: "log",
        title: "Build log",
        step: "build",
        status: "pass",
        lines: ["$ npm run build", "✓ built in 3.8s"],
      },
    ],
  };
}

interface RawPipelineRun {
  stages: { key: string; name: string; state: "queued" | "running" | "done" | "failed" }[];
  retries: { source: string; target: string; times: number }[];
}

afterEach(cleanup);

describe("AgentLoop", () => {
  it("渲染有效回路与汇总，丢弃非法回路", () => {
    render(<AgentLoop data={fixture()} title="Dev loop" />);
    expect(screen.getByRole("heading", { name: "Dev loop" })).toBeTruthy();
    expect(screen.getByText("Iteration 4")).toBeTruthy();
    expect(screen.getByText("18s")).toBeTruthy();
    expect(screen.getAllByText("4.2K tokens")).toHaveLength(2);
    expect(screen.getAllByText("运行中 · Plan")).toHaveLength(2);
    expect(screen.getAllByRole("button", { name: /回到/ })).toHaveLength(2);
    expect(screen.getByRole("button", { name: /QA 回到 Build，2 次/ })).toBeTruthy();
    expect(screen.getByRole("progressbar", { name: /Plan/ }).getAttribute("aria-valuenow")).toBe(
      "40",
    );
  });

  it("支持通过 adapter 转换自有接口数据", () => {
    const raw: RawPipelineRun = {
      stages: [
        { key: "s1", name: "Analyze", state: "done" },
        { key: "s2", name: "Verify", state: "running" },
      ],
      retries: [{ source: "s2", target: "s1", times: 2 }],
    };
    render(
      <AgentLoop
        title="Pipeline"
        data={raw}
        adapter={(source: RawPipelineRun): AgentLoopData => ({
          steps: source.stages.map((stage) => ({
            id: stage.key,
            label: stage.name,
            status: stage.state,
          })),
          loops: source.retries.map((retry) => ({
            from: retry.source,
            to: retry.target,
            count: retry.times,
          })),
        })}
      />,
    );
    expect(screen.getByText("Iteration 3")).toBeTruthy();
    expect(screen.getByRole("button", { name: /Verify 回到 Analyze，2 次/ })).toBeTruthy();
  });

  it("缺省数据进入空态，支持 loading/error 状态与重试回调", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(<AgentLoop title="Dev loop" labels={{ empty: "暂无循环记录" }} />);
    expect(screen.getByRole("heading", { name: "Dev loop" })).toBeTruthy();
    expect(screen.getByText("暂无循环记录")).toBeTruthy();

    rerender(<AgentLoop title="Dev loop" status="loading" />);
    expect(screen.getByRole("heading", { name: "Dev loop" })).toBeTruthy();
    expect(screen.getByText("加载中")).toBeTruthy();

    rerender(
      <AgentLoop title="Dev loop" status="error" error="拉取运行循环失败" onRetry={onRetry} />,
    );
    expect(screen.getByRole("alert").textContent).toContain("拉取运行循环失败");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("打开步骤详情、回报选择并在 Escape 后归还焦点", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn<(selection: LoopSelection) => void>();
    render(<AgentLoop data={fixture()} onSelect={onSelect} />);
    const plan = screen.getByRole("button", { name: /^Plan.*第 1/ });
    await user.click(plan);
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText("拆成 4 处改动")).toBeTruthy();
    expect(within(dialog).getByText(/Opus 5.5/)).toBeTruthy();
    expect(onSelect).toHaveBeenLastCalledWith({ step: expect.objectContaining({ id: "plan" }) });
    expect(dialog.contains(document.activeElement)).toBe(true);
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(plan);
    expect(onSelect).toHaveBeenLastCalledWith(null);
  });

  it("支持受控选中状态与 labels、formatValue 覆盖", async () => {
    const user = userEvent.setup();
    const data = fixture();
    const onSelectedChange = vi.fn<(selection: LoopSelection) => void>();
    const { rerender } = render(
      <AgentLoop
        data={data}
        selected={{ step: data.steps[0]! }}
        onSelectedChange={onSelectedChange}
        formatValue={(v) => `${v}t`}
        labels={{ iteration: (n) => `第 ${n} 轮`, metricTokens: "用量" }}
      />,
    );
    expect(screen.getByText("第 4 轮")).toBeTruthy();
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText("用量")).toBeTruthy();
    expect(within(dialog).getByText("4200t")).toBeTruthy();

    await user.click(within(dialog).getByRole("button", { name: "关闭详情" }));
    expect(onSelectedChange).toHaveBeenLastCalledWith(null);
    expect(screen.getByRole("dialog")).toBeTruthy();

    rerender(<AgentLoop data={data} selected={null} onSelectedChange={onSelectedChange} />);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("方向键与 Home/End 在步骤间移动焦点", async () => {
    const user = userEvent.setup();
    render(<AgentLoop data={fixture()} />);
    const plan = screen.getByRole("button", { name: /^Plan.*第 1/ });
    const build = screen.getByRole("button", { name: /^Build.*第 2/ });
    const security = screen.getByRole("button", { name: /^Security.*第 5/ });
    plan.focus();
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(build);
    await user.keyboard("{End}");
    expect(document.activeElement).toBe(security);
    await user.keyboard("{Home}");
    expect(document.activeElement).toBe(plan);
  });

  it("回路与产物按钮打开详情并回报选择", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn<(selection: LoopSelection) => void>();
    render(<AgentLoop data={fixture()} onSelect={onSelect} />);
    await user.click(screen.getByRole("button", { name: /QA 回到 Build，2 次/ }));
    expect(within(screen.getByRole("dialog")).getByText("375px 下按钮压住页脚")).toBeTruthy();
    expect(onSelect).toHaveBeenLastCalledWith({
      loop: expect.objectContaining({ from: "qa", to: "build" }),
    });
    await user.keyboard("{Escape}");
    await user.click(screen.getByRole("button", { name: /Build log/ }));
    expect(within(screen.getByRole("dialog")).getByText(/built in 3\.8s/)).toBeTruthy();
    expect(onSelect).toHaveBeenLastCalledWith({ artifact: expect.objectContaining({ id: "l1" }) });
  });
});
