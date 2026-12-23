import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AgentSchedulesScreen,
  type AgentScheduleDraft,
  type AgentScheduleItem,
  type AgentSchedulesScreenData,
  type AppShellData,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_SCHEDULES_DATA: AgentSchedulesScreenData = {
  title: "定时周期智能体调度台",
  workspaceName: "ops-cron",
  timeline: {
    windowLabel: "09:00 – 18:00",
    currentTimeLabel: "14:20",
    currentPositionPercent: 58,
    hours: ["09:00", "11:00", "13:00", "15:00", "17:00"],
    runs: [
      {
        id: "run-1",
        scheduleId: "sch-1",
        scheduleName: "核心账务对账巡检",
        timeLabel: "11:00",
        positionPercent: 25,
        status: "completed",
      },
      {
        id: "run-2",
        scheduleId: "sch-2",
        scheduleName: "网关延迟异常汇总",
        timeLabel: "14:20",
        positionPercent: 58,
        status: "running",
        progressPercent: 64,
      },
      {
        id: "run-3",
        scheduleId: "sch-1",
        scheduleName: "核心账务对账巡检",
        timeLabel: "16:00",
        positionPercent: 80,
        status: "upcoming",
      },
    ],
  },
  schedules: [
    {
      id: "sch-1",
      name: "核心账务对账巡检",
      description: "每小时核对清结算流水差异并生成异常清单。",
      agentName: "清结算巡检智能体",
      cadenceLabel: "每小时",
      nextRunCountdown: "40 分钟后",
      lastRunAt: "13:00",
      lastStatus: "succeeded",
      enabled: true,
    },
    {
      id: "sch-2",
      name: "网关延迟异常汇总",
      description: "实时聚合慢请求并输出定位建议。",
      agentName: "可观测分析智能体",
      cadenceLabel: "每 30 分钟",
      nextRunCountdown: "10 分钟后",
      lastRunAt: "14:20",
      lastStatus: "running",
      runningProgressPercent: 64,
      enabled: true,
    },
    {
      id: "sch-3",
      name: "周度工单积压清理",
      agentName: "客服治理智能体",
      cadenceLabel: "工作日 09:00",
      nextRunCountdown: "明天 09:00",
      lastRunAt: "昨天 09:00",
      lastStatus: "failed",
      enabled: false,
    },
  ],
};

const SHELL_DATA: AppShellData = {
  workspace: { name: "Nova Ops", monogram: "N" },
  navItems: [{ id: "schedules", label: "周期调度" }],
};

describe("AgentSchedulesScreen", () => {
  it("支持时间轴展示、启停开关、立即触发与新建定时任务", async () => {
    const user = userEvent.setup();
    const onToggleSchedule = vi.fn<(schedule: AgentScheduleItem, enabled: boolean) => void>();
    const onRunNow = vi.fn<(schedule: AgentScheduleItem) => void>();
    const onCreateSchedule = vi.fn<(draft: AgentScheduleDraft) => void>();

    render(
      <AgentSchedulesScreen
        data={SAMPLE_SCHEDULES_DATA}
        onToggleSchedule={onToggleSchedule}
        onRunNow={onRunNow}
        onCreateSchedule={onCreateSchedule}
      />,
    );

    expect(screen.getByText("当前 14:20")).toBeTruthy();
    expect(screen.getAllByText("64%").length).toBeGreaterThan(0);

    await user.click(
      screen.getByRole("switch", { name: "切换定时任务启停状态：核心账务对账巡检" }),
    );
    expect(onToggleSchedule).toHaveBeenCalledWith(expect.objectContaining({ id: "sch-1" }), false);

    await user.click(screen.getByRole("button", { name: "立即触发任务：核心账务对账巡检" }));
    expect(onRunNow).toHaveBeenCalledWith(expect.objectContaining({ id: "sch-1" }));

    await user.click(screen.getByRole("button", { name: "新建定时任务" }));
    await user.type(screen.getByLabelText("任务名称"), "夜间索引健康巡检");
    await user.click(screen.getByRole("button", { name: "创建任务" }));
    expect(onCreateSchedule).toHaveBeenCalledWith(
      expect.objectContaining({ name: "夜间索引健康巡检", cadenceLabel: "每小时" }),
    );
    expect(screen.getByText("夜间索引健康巡检")).toBeTruthy();
  });

  it("支持 adapter、数据状态切换、labels 覆盖与 shell='inset'", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <AgentSchedulesScreen
        shell="inset"
        shellData={SHELL_DATA}
        data={{
          heading: "自定义调度中心",
          now: "10:15",
          jobs: [{ key: "j1", title: "日志归档校验", cronText: "每日 02:30", owner: "归档智能体" }],
        }}
        adapter={(raw: {
          heading: string;
          now: string;
          jobs: { key: string; title: string; cronText: string; owner: string }[];
        }) => ({
          title: raw.heading,
          timeline: {
            currentTimeLabel: raw.now,
            currentPositionPercent: 40,
            hours: ["08:00", "10:00", "12:00"],
            runs: [
              {
                id: "r1",
                scheduleId: "j1",
                scheduleName: "日志归档校验",
                timeLabel: "10:15",
                positionPercent: 40,
                status: "running",
                progressPercent: 52,
              },
            ],
          },
          schedules: raw.jobs.map((job) => ({
            id: job.key,
            name: job.title,
            agentName: job.owner,
            cadenceLabel: job.cronText,
            nextRunCountdown: "16 小时后",
            lastStatus: "succeeded",
            enabled: true,
          })),
        })}
        labels={{ createScheduleAction: "新增排期" }}
      />,
    );

    expect(screen.getByText("Nova Ops")).toBeTruthy();
    expect(screen.getByText("自定义调度中心")).toBeTruthy();
    expect(screen.getByRole("button", { name: "新增排期" })).toBeTruthy();

    rerender(<AgentSchedulesScreen status="loading" labels={{ loading: "正在读取调度计划" }} />);
    expect(screen.getByText("正在读取调度计划")).toBeTruthy();

    rerender(<AgentSchedulesScreen status="empty" labels={{ empty: "暂无定时周期任务" }} />);
    expect(screen.getByText("暂无定时周期任务")).toBeTruthy();

    rerender(
      <AgentSchedulesScreen
        status="error"
        error="调度器心跳超时"
        onRetry={onRetry}
        labels={{ retry: "重试连接调度器" }}
      />,
    );
    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重试连接调度器" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
