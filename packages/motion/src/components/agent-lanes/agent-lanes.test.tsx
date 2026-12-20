import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AgentLanes, type AgentLanesData, type LaneTask } from "../../index.js";

afterEach(cleanup);

const agents = [
  { id: "ops", name: "运维" },
  { id: "dev", name: "开发" },
];

const task: LaneTask = {
  id: "rotate",
  agentId: "ops",
  title: "更新凭据",
  start: 60000,
  status: "waiting",
  ask: "现在更新？",
};

const baseData: AgentLanesData = { agents, tasks: [task] };

interface RawScheduleResponse {
  workers: { uid: string; label: string }[];
  jobs: {
    jobId: string;
    workerUid: string;
    name: string;
    state: LaneTask["status"];
    startedAt: number;
    endedAt?: number;
  }[];
}

describe("AgentLanes", () => {
  it("未提供审批回调时不渲染批准与拒绝按钮，提供后回传原始任务", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<AgentLanes data={baseData} now={120000} />);
    await user.click(screen.getByRole("button", { name: /更新凭据.*待确认/ }));
    const readOnlyDialog = screen.getByRole("dialog");
    expect(readOnlyDialog.textContent).toContain(task.ask);
    expect(within(readOnlyDialog).queryByRole("button", { name: "批准" })).toBeNull();
    expect(within(readOnlyDialog).queryByRole("button", { name: "拒绝" })).toBeNull();

    const onApprove = vi.fn<(item: LaneTask) => void>();
    const onReject = vi.fn<(item: LaneTask) => void>();
    rerender(<AgentLanes data={baseData} now={120000} onApprove={onApprove} onReject={onReject} />);
    await user.click(screen.getByRole("button", { name: "批准" }));
    expect(onApprove).toHaveBeenCalledWith(task);
    expect(screen.getByRole("button", { name: /更新凭据.*待确认/ })).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /更新凭据.*待确认/ }));
    await user.click(screen.getByRole("button", { name: "拒绝" }));
    expect(onReject).toHaveBeenCalledWith(task);
  });

  it("支持通过 adapter 转换外部泳道数据并支持 formatValue 与 labels 覆盖", () => {
    const raw: RawScheduleResponse = {
      workers: [{ uid: "w1", label: "SQL Bot" }],
      jobs: [
        {
          jobId: "j1",
          workerUid: "w1",
          name: "Backfill index",
          state: "running",
          startedAt: 60000,
        },
      ],
    };
    const adapter = (source: RawScheduleResponse): AgentLanesData => ({
      agents: source.workers.map((w) => ({ id: w.uid, name: w.label })),
      tasks: source.jobs.map((j) => ({
        id: j.jobId,
        agentId: j.workerUid,
        title: j.name,
        status: j.state,
        start: j.startedAt,
        end: j.endedAt,
      })),
    });

    render(
      <AgentLanes
        data={raw}
        adapter={adapter}
        now={180000}
        span={600000}
        formatValue={(ms) => `${Math.round(ms / 60000)}m`}
        labels={{
          title: "Run Lanes",
          statusRunning: "Active",
          windowSpan: (duration) => `Last ${duration}`,
        }}
      />,
    );
    expect(screen.getByText("Run Lanes")).toBeTruthy();
    expect(screen.getByText("Last 10m")).toBeTruthy();
    expect(screen.getByRole("button", { name: /Backfill index Active.*2m/ })).toBeTruthy();
  });

  it("缺省数据时展示空态，加载态与错误态保留标题并支持重试", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(
      <AgentLanes title="任务泳道" labels={{ empty: "当前无并行任务" }} />,
    );
    expect(screen.getByText("任务泳道")).toBeTruthy();
    expect(screen.getByText("当前无并行任务")).toBeTruthy();

    rerender(<AgentLanes title="任务泳道" status="loading" />);
    expect(screen.getByRole("article", { name: "任务泳道" }).getAttribute("aria-busy")).toBe(
      "true",
    );
    expect(screen.getByText("任务泳道")).toBeTruthy();

    rerender(
      <AgentLanes title="任务泳道" status="error" error="时间线接口超时" onRetry={onRetry} />,
    );
    expect(screen.getByRole("alert").textContent).toContain("时间线接口超时");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("支持受控 openTaskId 展开任务浮层", async () => {
    const user = userEvent.setup();
    const onOpenTaskIdChange = vi.fn<(id: string | null) => void>();
    render(
      <AgentLanes
        data={baseData}
        now={120000}
        openTaskId="rotate"
        onOpenTaskIdChange={onOpenTaskIdChange}
      />,
    );
    expect(screen.getByRole("dialog", { name: /更新凭据/ })).toBeTruthy();
    await user.keyboard("{Escape}");
    expect(onOpenTaskIdChange).toHaveBeenCalledWith(null);
    expect(screen.getByRole("dialog", { name: /更新凭据/ })).toBeTruthy();
  });

  it("时间窗口仅显示相交任务，保留真实耗时与打开回调", async () => {
    const user = userEvent.setup();
    const opened: LaneTask[] = [];
    const live: LaneTask = {
      ...task,
      start: 0,
      status: "running",
      summary: ["已读取配置", "正在更新"],
    };
    render(
      <AgentLanes
        data={{
          agents,
          tasks: [
            live,
            { ...task, id: "past", end: 90000, title: "已过期", status: "done" },
            { ...task, id: "future", start: 140000, title: "未开始" },
          ],
        }}
        now={120000}
        span={30000}
        onOpen={(value) => opened.push(value)}
      />,
    );
    const lane = screen.getByRole("list", { name: "运维" });
    const block = within(lane).getByRole("button");
    expect(block.getAttribute("aria-label")).toContain("2 分钟");
    await user.click(block);
    expect(screen.getByText("正在更新")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "打开" }));
    expect(opened[0]).toBe(live);
  });
});
