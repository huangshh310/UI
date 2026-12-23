import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AgentsRoadmapScreen,
  type AgentsRoadmapScreenData,
  type AgentsRoadmapStatusFilter,
  type AgentsRoadmapTask,
  type AppShellData,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_ROADMAP_DATA: AgentsRoadmapScreenData = {
  title: "多智能体研发路线图",
  subtitle: "按日跟踪未来两周自动交付计划与阻塞项",
  horizonLabel: "5/4 - 5/10",
  days: [
    { date: "2026-05-04", label: "5/4", weekday: "周一", weekLabel: "第 19 周", isToday: true },
    { date: "2026-05-05", label: "5/5", weekday: "周二", weekLabel: "第 19 周" },
    { date: "2026-05-06", label: "5/6", weekday: "周三", weekLabel: "第 19 周" },
    { date: "2026-05-07", label: "5/7", weekday: "周四", weekLabel: "第 19 周" },
    { date: "2026-05-08", label: "5/8", weekday: "周五", weekLabel: "第 19 周" },
  ],
  agents: [
    { id: "ag-release", name: "发布护航智能体", role: "版本交付", initials: "FB" },
    { id: "ag-qa", name: "回归质检智能体", role: "质量门禁", initials: "QA" },
  ],
  tasks: [
    {
      id: "task-1",
      title: "完成索引分片迁移压测",
      agentId: "ag-release",
      status: "on_track",
      startDayIndex: 0,
      durationDays: 3,
      milestoneLabel: "5/6 压测报告",
      progressPercent: 70,
      summary: "验证分片扩容后 P99 尾延迟维持在 90ms 以内。",
      deliverables: ["压测指标报告", "分片配置清单"],
    },
    {
      id: "task-2",
      title: "生产网关灰度权重放量审批",
      agentId: "ag-release",
      status: "awaiting_approval",
      startDayIndex: 1,
      durationDays: 2,
      milestoneLabel: "5/6 灰度 25%",
      progressPercent: 40,
      dependencyLabel: "等待值班负责人确认放量窗口",
      canUnblock: true,
    },
    {
      id: "task-3",
      title: "全链路容灾演练脚本修复",
      agentId: "ag-qa",
      status: "delayed",
      startDayIndex: 2,
      durationDays: 3,
      overdueDays: 2,
      dependencyLabel: "等待上游沙箱镜像同步完成",
      progressPercent: 25,
    },
  ],
};

const SHELL_DATA: AppShellData = {
  workspace: { name: "Nova Studio", monogram: "N" },
  navItems: [{ id: "roadmap", label: "智能体路线图" }],
};

describe("AgentsRoadmapScreen", () => {
  it("支持状态筛选、智能体筛选、点击任务条展开详情与解除阻塞回调", async () => {
    const user = userEvent.setup();
    const onStatusFilterChange = vi.fn<(status: AgentsRoadmapStatusFilter) => void>();
    const onAgentFilterChange = vi.fn<(agentId: string) => void>();
    const onSelectTask = vi.fn<(task: AgentsRoadmapTask) => void>();
    const onUnblockTask = vi.fn<(task: AgentsRoadmapTask) => void>();

    render(
      <AgentsRoadmapScreen
        data={SAMPLE_ROADMAP_DATA}
        onStatusFilterChange={onStatusFilterChange}
        onAgentFilterChange={onAgentFilterChange}
        onSelectTask={onSelectTask}
        onUnblockTask={onUnblockTask}
      />,
    );

    expect(screen.getByText("完成索引分片迁移压测")).toBeTruthy();
    expect(screen.getByText("逾期 2 天")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /等待你审批/ }));
    expect(onStatusFilterChange).toHaveBeenCalledWith("awaiting_approval");
    expect(screen.queryByText("完成索引分片迁移压测")).toBeNull();
    expect(screen.getByText("生产网关灰度权重放量审批")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /生产网关灰度权重放量审批/ }));
    expect(onSelectTask).toHaveBeenCalledWith(expect.objectContaining({ id: "task-2" }));
    expect(screen.getByRole("button", { name: "批准放行" })).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "批准放行" }));
    expect(onUnblockTask).toHaveBeenCalledWith(expect.objectContaining({ id: "task-2" }));
    expect(screen.getAllByText("已触发放行").length).toBeGreaterThan(0);

    await user.click(screen.getByRole("button", { name: /全部/ }));
    await user.selectOptions(screen.getByLabelText("负责智能体"), "ag-qa");
    expect(onAgentFilterChange).toHaveBeenCalledWith("ag-qa");
    expect(screen.getByText("全链路容灾演练脚本修复")).toBeTruthy();
    expect(screen.queryByText("完成索引分片迁移压测")).toBeNull();
  });

  it("支持 adapter、数据状态切换、自定义 labels 与 shell='inset'", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <AgentsRoadmapScreen
        shell="inset"
        shellData={SHELL_DATA}
        data={{
          heading: "季度交付路线图",
          dates: [
            { iso: "2026-06-01", text: "6/1", day: "周一" },
            { iso: "2026-06-02", text: "6/2", day: "周二" },
          ],
          owners: [{ id: "op-1", name: "编排巡检智能体", title: "稳定性" }],
          items: [
            {
              key: "rm-1",
              name: "巡检规则自动下发",
              ownerId: "op-1",
              state: "blocked" as const,
              start: 0,
              span: 2,
              blocker: "依赖配置中心权限生效",
            },
          ],
        }}
        adapter={(raw: {
          heading: string;
          dates: { iso: string; text: string; day: string }[];
          owners: { id: string; name: string; title: string }[];
          items: {
            key: string;
            name: string;
            ownerId: string;
            state: "blocked";
            start: number;
            span: number;
            blocker: string;
          }[];
        }) => ({
          title: raw.heading,
          days: raw.dates.map((d) => ({ date: d.iso, label: d.text, weekday: d.day })),
          agents: raw.owners.map((o) => ({ id: o.id, name: o.name, role: o.title })),
          tasks: raw.items.map((item) => ({
            id: item.key,
            title: item.name,
            agentId: item.ownerId,
            status: item.state,
            startDayIndex: item.start,
            durationDays: item.span,
            dependencyLabel: item.blocker,
          })),
        })}
        labels={{ statusBlocked: "上游阻塞" }}
      />,
    );

    expect(screen.getByText("Nova Studio")).toBeTruthy();
    expect(screen.getByText("季度交付路线图")).toBeTruthy();
    expect(screen.getByRole("button", { name: /上游阻塞/ })).toBeTruthy();

    rerender(<AgentsRoadmapScreen status="loading" labels={{ loading: "正在加载路线图排期" }} />);
    expect(screen.getByText("正在加载路线图排期")).toBeTruthy();

    rerender(<AgentsRoadmapScreen status="empty" labels={{ empty: "暂无排期路线图" }} />);
    expect(screen.getByText("暂无排期路线图")).toBeTruthy();

    rerender(
      <AgentsRoadmapScreen
        status="error"
        error="排期接口返回异常"
        onRetry={onRetry}
        labels={{ retry: "重新加载路线图" }}
      />,
    );
    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重新加载路线图" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
