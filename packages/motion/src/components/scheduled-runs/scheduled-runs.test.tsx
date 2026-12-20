import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ScheduledRuns,
  type ScheduledPart,
  type ScheduledSlot,
  type ScheduledTask,
} from "../../index.js";

const TASKS: ScheduledTask[] = [
  { id: "t1", title: "升级 React 19", usage: 30, agent: "编码代理", at: { day: 0, session: 0 } },
  { id: "t2", title: "迁移 OAuth 2.1", usage: 140, agent: "编码代理", detail: "跨时段大任务" },
  { id: "t3", title: "生成季度指标", usage: 40, agent: "分析代理" },
];
const DAYS = ["周一", "周二", "周三"];
const SESSIONS = ["09:00", "14:00", "19:00"];

afterEach(cleanup);

describe("ScheduledRuns", () => {
  it("自动模式按配额跨时段拆分大任务，切换手动与代理筛选回调新值", () => {
    const onModeChange = vi.fn<(mode: string) => void>();
    const onAgentFilterChange = vi.fn<(agent: string | null) => void>();
    render(
      <ScheduledRuns
        data={TASKS}
        days={DAYS}
        sessions={SESSIONS}
        now={{ day: 0, session: 1 }}
        onModeChange={onModeChange}
        onAgentFilterChange={onAgentFilterChange}
      />,
    );

    expect(screen.getByText("全部任务已排期")).toBeTruthy();
    expect(screen.getByText("1/2")).toBeTruthy();
    expect(screen.getByText("2/2")).toBeTruthy();

    fireEvent.click(screen.getByRole("radio", { name: "手动" }));
    expect(onModeChange).toHaveBeenCalledWith("manual");
    expect(screen.getByText("2")).toBeTruthy();

    const filterBtn = screen.getByRole("button", { name: "分析代理" });
    fireEvent.click(filterBtn);
    expect(filterBtn.getAttribute("aria-pressed")).toBe("true");
    expect(onAgentFilterChange).toHaveBeenCalledWith("分析代理");
  });

  it("受控 mode 不自行切换", () => {
    render(<ScheduledRuns data={TASKS} days={DAYS} sessions={SESSIONS} mode="auto" />);
    fireEvent.click(screen.getByRole("radio", { name: "手动" }));
    expect((screen.getByRole("radio", { name: "自动" }) as HTMLInputElement).checked).toBe(true);
  });

  it("手动放置、移动与移出排期均回调事件载荷", () => {
    const onPlace = vi.fn<(task: ScheduledTask, parts: ScheduledPart[]) => void>();
    const onMove = vi.fn<(part: ScheduledPart, to: ScheduledSlot) => void>();
    const onUnschedule = vi.fn<(taskId: string) => void>();
    render(
      <ScheduledRuns
        data={TASKS}
        days={DAYS}
        sessions={SESSIONS}
        defaultMode="manual"
        onPlace={onPlace}
        onMove={onMove}
        onUnschedule={onUnschedule}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /生成季度指标/ }));
    fireEvent.click(screen.getAllByRole("button", { name: /排入此时段/ })[0]!);
    expect(onPlace.mock.calls[0]?.[0].id).toBe("t3");

    fireEvent.click(screen.getByRole("button", { name: /生成季度指标/ }));
    fireEvent.click(screen.getAllByRole("button", { name: "移到此时段" })[0]!);
    expect(onMove.mock.calls[0]?.[0].taskId).toBe("t3");

    fireEvent.click(screen.getByRole("button", { name: /生成季度指标/ }));
    fireEvent.click(screen.getByRole("button", { name: "移出排期" }));
    expect(onUnschedule).toHaveBeenCalledWith("t3");
    expect(
      within(screen.getByText("待排队列").parentElement!.parentElement!).getByText("生成季度指标"),
    ).toBeTruthy();
  });

  it("未提供 onMove / onUnschedule 时不渲染对应入口", () => {
    render(<ScheduledRuns data={TASKS} days={DAYS} sessions={SESSIONS} defaultMode="manual" />);
    fireEvent.click(screen.getByRole("button", { name: /升级 React 19/ }));
    expect(screen.queryByRole("button", { name: "移到此时段" })).toBeNull();
    expect(screen.queryByRole("button", { name: "移出排期" })).toBeNull();
  });

  it("通过 adapter 转换接口数据，labels 覆盖文案", () => {
    interface Job {
      key: string;
      name: string;
      cost: number;
    }
    render(
      <ScheduledRuns
        data={[{ key: "j1", name: "Nightly build", cost: 50 }] satisfies Job[]}
        adapter={(rows: Job[]) => rows.map((r) => ({ id: r.key, title: r.name, usage: r.cost }))}
        days={DAYS}
        sessions={SESSIONS}
        labels={{ taskCount: (n) => `${n} jobs`, agentFallback: "Agent" }}
      />,
    );
    expect(screen.getByText("Nightly build")).toBeTruthy();
    expect(screen.getByText("1 jobs")).toBeTruthy();
    expect(screen.getByText("Agent")).toBeTruthy();
  });

  it("空、加载、错误三态保留标题栏，错误态可重试", () => {
    const onRetry = vi.fn<() => void>();
    const { rerender, container } = render(
      <ScheduledRuns days={DAYS} sessions={SESSIONS} title="排期" labels={{ empty: "没有任务" }} />,
    );
    expect(screen.getByText("没有任务")).toBeTruthy();
    expect(screen.getByText("排期")).toBeTruthy();

    rerender(<ScheduledRuns days={DAYS} sessions={SESSIONS} status="loading" />);
    expect(container.querySelector('[data-slot="scheduled-runs"]')?.getAttribute("aria-busy")).toBe(
      "true",
    );

    rerender(
      <ScheduledRuns
        days={DAYS}
        sessions={SESSIONS}
        status="error"
        error="排程服务异常"
        onRetry={onRetry}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("排程服务异常");
    fireEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
