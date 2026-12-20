/** WorkflowRunTimeline 的行为规约。测试接缝：@matt-ui/motion 公开入口。 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  WorkflowRunTimeline,
  type WorkflowRun,
  type WorkflowRunTimelineData,
  type WorkflowTimelineShiftDirection,
} from "../../index.js";

const FROM = Date.UTC(2026, 11, 14, 0, 0);
const TO = Date.UTC(2026, 11, 18, 0, 0);
const NOW = Date.UTC(2026, 11, 16, 10, 4);

const DATA: WorkflowRunTimelineData = {
  from: FROM,
  to: TO,
  now: NOW,
  runs: [
    {
      id: "r1",
      label: "#1283",
      subject: "Vela Freight",
      needsYou: true,
      phases: [
        {
          id: "p1",
          kind: "approval",
          label: "人工审批",
          start: Date.UTC(2026, 11, 15, 6, 0),
          end: NOW,
          status: "waiting",
        },
      ],
    },
    {
      id: "r2",
      label: "#1284",
      subject: "Solaris Logistics",
      upcoming: true,
      phases: [
        {
          id: "p2",
          kind: "wait",
          label: "计划触发",
          start: Date.UTC(2026, 11, 17, 2, 0),
          end: Date.UTC(2026, 11, 17, 12, 0),
          status: "waiting",
        },
      ],
    },
  ],
};

interface PipelineHistoryResponse {
  windowStart: number;
  windowEnd: number;
  jobs: {
    jobId: string;
    code: string;
    waitingApproval?: boolean;
    steps: { stepId: string; type: "agent" | "approval"; startedAt: number; finishedAt: number }[];
  }[];
}

afterEach(cleanup);

const card = () => screen.getByRole("article", { name: "自动化工作流时间轴" });

describe("WorkflowRunTimeline", () => {
  it("渲染运行轨道、待处理标记与当前时间标线，并触发打开与时间窗翻页回调", async () => {
    const user = userEvent.setup();
    const onOpen = vi.fn<(run: WorkflowRun) => void>();
    const onShift = vi.fn<(dir: WorkflowTimelineShiftDirection) => void>();
    render(<WorkflowRunTimeline data={DATA} onOpen={onOpen} onShift={onShift} />);

    expect(within(card()).getByText("10:04")).toBeTruthy();
    expect(within(card()).getByText("待处理")).toBeTruthy();
    await user.click(within(card()).getByRole("button", { name: /#1283/ }));
    expect(onOpen).toHaveBeenCalledWith(expect.objectContaining({ id: "r1", label: "#1283" }));

    await user.click(within(card()).getByRole("button", { name: "下一时间窗" }));
    expect(onShift).toHaveBeenCalledWith(1);
  });

  it("未提供 onShift 时不渲染翻页按钮", () => {
    render(<WorkflowRunTimeline data={DATA} />);
    expect(within(card()).queryByRole("button", { name: "上一时间窗" })).toBeNull();
    expect(within(card()).queryByRole("button", { name: "下一时间窗" })).toBeNull();
  });

  it("通过 adapter 转换接口结构并覆盖 formatDate / formatTime / labels", () => {
    const api: PipelineHistoryResponse = {
      windowStart: FROM,
      windowEnd: TO,
      jobs: [
        {
          jobId: "j1",
          code: "JOB-9",
          waitingApproval: true,
          steps: [{ stepId: "s1", type: "approval", startedAt: FROM + 3_600_000, finishedAt: NOW }],
        },
      ],
    };

    render(
      <WorkflowRunTimeline
        title="Workflow runs"
        data={api}
        adapter={(src: PipelineHistoryResponse) => ({
          from: src.windowStart,
          to: src.windowEnd,
          now: NOW,
          runs: src.jobs.map((j) => ({
            id: j.jobId,
            label: j.code,
            needsYou: j.waitingApproval,
            phases: j.steps.map((s) => ({
              id: s.stepId,
              kind: s.type,
              label: s.type,
              start: s.startedAt,
              end: s.finishedAt,
            })),
          })),
        })}
        formatDate={(ms) => `D${new Date(ms).getUTCDate()}`}
        formatTime={() => "NOW"}
        labels={{
          needsYou: "Action required",
          approval: "Approval",
          summary: (active, upcoming) => `${active} runs · ${upcoming} scheduled`,
        }}
      />,
    );

    const panel = screen.getByRole("article", { name: "Workflow runs" });
    expect(within(panel).getByText("1 runs · 0 scheduled")).toBeTruthy();
    expect(within(panel).getByText("Action required")).toBeTruthy();
    expect(within(panel).getByText("D14 – D18")).toBeTruthy();
    expect(within(panel).getByText("NOW")).toBeTruthy();
  });

  it("处理空态、加载态、错误态与重试回调，非成功态保持标题可见", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(<WorkflowRunTimeline labels={{ empty: "该时间窗内无运行记录" }} />);

    expect(within(card()).getByText("该时间窗内无运行记录")).toBeTruthy();

    rerender(<WorkflowRunTimeline status="loading" />);
    expect(card().getAttribute("aria-busy")).toBe("true");
    expect(within(card()).getByText("自动化工作流时间轴")).toBeTruthy();

    rerender(<WorkflowRunTimeline status="error" error="工作流接口响应超时" onRetry={onRetry} />);
    expect(within(card()).getByRole("alert").textContent).toContain("工作流接口响应超时");
    await user.click(within(card()).getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("选中轨道同时支持非受控与受控模式", async () => {
    const user = userEvent.setup();
    const onSelectedRunIdChange = vi.fn<(id: string | null) => void>();

    const { rerender } = render(
      <WorkflowRunTimeline
        data={DATA}
        defaultSelectedRunId={null}
        onSelectedRunIdChange={onSelectedRunIdChange}
      />,
    );

    await user.click(within(card()).getByRole("button", { name: /#1283/ }));
    expect(within(card()).getByRole("button", { name: /#1283/ }).getAttribute("aria-pressed")).toBe(
      "true",
    );

    rerender(
      <WorkflowRunTimeline
        data={DATA}
        selectedRunId="r2"
        onSelectedRunIdChange={onSelectedRunIdChange}
      />,
    );
    await user.click(within(card()).getByRole("button", { name: /#1283/ }));
    expect(within(card()).getByRole("button", { name: /#1284/ }).getAttribute("aria-pressed")).toBe(
      "true",
    );
    expect(onSelectedRunIdChange).toHaveBeenCalledTimes(2);
    expect(onSelectedRunIdChange).toHaveBeenLastCalledWith("r1");
  });
});
