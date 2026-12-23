import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AgentWorkloadScreen,
  type AgentWorkloadLimitAdjustment,
  type AgentWorkloadScreenData,
  type AgentWorkloadSlotSelection,
  type AppShellData,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_WORKLOAD_DATA: AgentWorkloadScreenData = {
  title: "多智能体逐小时负载监测",
  hours: ["12:00", "13:00", "14:00", "15:00"],
  currentHour: "15:00",
  summary: {
    busiestHour: "14:00",
    busiestUtilizationPercent: 92,
    maxWaitSeconds: 42,
    liveUtilizationPercent: 74,
    activeWorkers: 14,
    totalCapacity: 19,
  },
  agents: [
    {
      id: "agent-triage",
      name: "Vega 值班分诊体",
      role: "告警聚合",
      model: "Nova-Mini",
      status: "active",
      currentConcurrency: 6,
      quotaLimit: 8,
      minLimit: 2,
      maxLimit: 16,
      slots: [
        { hour: "12:00", utilizationPercent: 35, runsCount: 42, queuedCount: 0, avgWaitSeconds: 2 },
        { hour: "13:00", utilizationPercent: 62, runsCount: 74, queuedCount: 2, avgWaitSeconds: 8 },
        {
          hour: "14:00",
          utilizationPercent: 92,
          runsCount: 118,
          queuedCount: 9,
          avgWaitSeconds: 42,
          note: "结算峰值触发并发队列积压",
        },
        {
          hour: "15:00",
          utilizationPercent: 75,
          runsCount: 84,
          queuedCount: 3,
          avgWaitSeconds: 12,
        },
      ],
    },
    {
      id: "agent-rca",
      name: "Atlas 根因诊断体",
      role: "日志检索",
      model: "Atlas-Reason",
      status: "throttled",
      currentConcurrency: 8,
      quotaLimit: 9,
      minLimit: 1,
      maxLimit: 12,
      slots: [
        { hour: "12:00", utilizationPercent: 20, runsCount: 14, queuedCount: 0, avgWaitSeconds: 1 },
        { hour: "13:00", utilizationPercent: 54, runsCount: 36, queuedCount: 1, avgWaitSeconds: 5 },
        {
          hour: "14:00",
          utilizationPercent: 88,
          runsCount: 64,
          queuedCount: 6,
          avgWaitSeconds: 28,
        },
        {
          hour: "15:00",
          utilizationPercent: 89,
          runsCount: 52,
          queuedCount: 4,
          avgWaitSeconds: 19,
        },
      ],
    },
  ],
};

const SHELL_DATA: AppShellData = {
  workspace: { name: "Kestrel SRE", monogram: "K" },
  navItems: [{ id: "workload", label: "负载热力" }],
};

describe("AgentWorkloadScreen", () => {
  it("支持点击热力单元格查看明细、调节配额上限与暂停恢复", async () => {
    const user = userEvent.setup();
    const onSelectSlot = vi.fn<(selection: AgentWorkloadSlotSelection) => void>();
    const onAdjustLimit = vi.fn<(adjustment: AgentWorkloadLimitAdjustment) => void>();

    render(
      <AgentWorkloadScreen
        data={SAMPLE_WORKLOAD_DATA}
        onSelectSlot={onSelectSlot}
        onAdjustLimit={onAdjustLimit}
      />,
    );

    const peakCell = screen.getByRole("button", {
      name: "Vega 值班分诊体 14:00 配额占用 92%",
    });
    await user.click(peakCell);
    expect(onSelectSlot).toHaveBeenCalledWith(
      expect.objectContaining({
        agentId: "agent-triage",
        hour: "14:00",
        isCurrentHour: false,
      }),
    );
    expect(screen.getByText("结算峰值触发并发队列积压")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "提高「Vega 值班分诊体」并发配额上限" }));
    expect(onAdjustLimit).toHaveBeenCalledWith(
      expect.objectContaining({
        agentId: "agent-triage",
        action: "increase",
        previousLimit: 8,
        nextLimit: 9,
        paused: false,
      }),
    );

    await user.click(screen.getAllByRole("button", { name: "暂停" })[0]!);
    expect(onAdjustLimit).toHaveBeenLastCalledWith(
      expect.objectContaining({
        agentId: "agent-triage",
        action: "pause",
        paused: true,
      }),
    );
    expect(screen.getByRole("button", { name: "恢复" })).toBeTruthy();
  });

  it("支持 adapter、数据状态切换、labels 覆盖与 shell='inset'", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <AgentWorkloadScreen
        shell="inset"
        shellData={SHELL_DATA}
        data={{
          heading: "调度集群负载概览",
          now: "10:00",
          peak: "09:00",
          waitSec: 15,
          loadPct: 60,
          workers: [
            {
              key: "w-1",
              title: "Orbit 巡检体",
              group: "巡检",
              active: 3,
              cap: 5,
              pct: 60,
              runs: 22,
            },
          ],
        }}
        adapter={(raw: {
          heading: string;
          now: string;
          peak: string;
          waitSec: number;
          loadPct: number;
          workers: {
            key: string;
            title: string;
            group: string;
            active: number;
            cap: number;
            pct: number;
            runs: number;
          }[];
        }) => ({
          title: raw.heading,
          hours: [raw.peak, raw.now],
          currentHour: raw.now,
          summary: {
            busiestHour: raw.peak,
            maxWaitSeconds: raw.waitSec,
            liveUtilizationPercent: raw.loadPct,
          },
          agents: raw.workers.map((worker) => ({
            id: worker.key,
            name: worker.title,
            role: worker.group,
            status: "active" as const,
            currentConcurrency: worker.active,
            quotaLimit: worker.cap,
            slots: [
              { hour: raw.peak, utilizationPercent: 80, runsCount: 30 },
              { hour: raw.now, utilizationPercent: worker.pct, runsCount: worker.runs },
            ],
          })),
        })}
        labels={{ limitsHeading: "并发额度调节" }}
      />,
    );

    expect(screen.getByText("Kestrel SRE")).toBeTruthy();
    expect(screen.getByText("调度集群负载概览")).toBeTruthy();
    expect(screen.getByText("并发额度调节")).toBeTruthy();

    rerender(<AgentWorkloadScreen status="loading" labels={{ loading: "正在采集集群热力" }} />);
    expect(screen.getByText("正在采集集群热力")).toBeTruthy();

    rerender(<AgentWorkloadScreen status="empty" labels={{ empty: "暂无智能体负载记录" }} />);
    expect(screen.getByText("暂无智能体负载记录")).toBeTruthy();

    rerender(
      <AgentWorkloadScreen
        status="error"
        error="负载调度遥测链路中断"
        onRetry={onRetry}
        labels={{ retry: "重试获取负载" }}
      />,
    );
    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重试获取负载" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
