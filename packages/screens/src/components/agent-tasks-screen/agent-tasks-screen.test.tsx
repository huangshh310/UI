import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AgentTasksScreen,
  type AgentTaskArtifact,
  type AgentTaskItem,
  type AgentTasksScreenData,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_TASKS_DATA: AgentTasksScreenData = {
  title: "我的任务进展",
  subtitle: "按项目聚焦当前事务，随时查看后台整理过程与已生成交付物",
  projects: [
    { id: "prj-finance", name: "第三季度经营复盘", description: "营收核对与董事会汇报准备" },
    { id: "prj-launch", name: "秋季版本发布", description: "客户通知与帮助中心更新" },
  ],
  tasks: [
    {
      id: "tsk-q3-check",
      projectId: "prj-finance",
      title: "第三季度分区域营收对账",
      status: "in_progress",
      statusSummary: "正在核对第三季度数据，已完成华东与华南区对账",
      progressPercent: 68,
      updatedAtLabel: "2 分钟前",
      helperNote: "由财务整理流程持续同步最新凭证",
      steps: [
        {
          id: "st-1",
          title: "汇总大区原始流水",
          detail: "已归并 3 个区域 1,420 条结算单据",
          timestampLabel: "09:40",
          status: "done",
        },
        {
          id: "st-2",
          title: "复核跨期确认项",
          detail: "正在比对 9 月底退税与递延收入差异",
          timestampLabel: "09:52",
          status: "active",
        },
      ],
      artifacts: [
        {
          id: "art-sheet",
          title: "Q3 分区域营收核对表（阶段版）",
          kindLabel: "表格文档",
          updatedAtLabel: "09:51",
          sizeLabel: "184 KB",
          summary: "已标注 2 处跨期确认差异供复核",
        },
      ],
    },
    {
      id: "tsk-draft-review",
      projectId: "prj-launch",
      title: "秋季版本客户升级指南",
      status: "waiting_review",
      statusSummary: "等待你确认草稿，已附带常见问题对照说明",
      progressPercent: 90,
      updatedAtLabel: "10 分钟前",
      steps: [
        {
          id: "st-3",
          title: "整理变更清单",
          detail: "提炼 6 项客户可见改动并生成升级步骤",
          timestampLabel: "09:20",
          status: "done",
        },
      ],
      artifacts: [
        {
          id: "art-guide",
          title: "秋季版本客户升级指南草稿",
          kindLabel: "发布草稿",
          updatedAtLabel: "09:35",
          sizeLabel: "42 KB",
        },
      ],
    },
  ],
};

describe("AgentTasksScreen", () => {
  it("按项目分组渲染任务与进度环，支持搜索筛选、展开过程抽屉与打开产物", async () => {
    const user = userEvent.setup();
    const onSelectTask = vi.fn<(task: AgentTaskItem) => void>();
    const onOpenArtifact = vi.fn<(artifact: AgentTaskArtifact, task: AgentTaskItem) => void>();

    render(
      <AgentTasksScreen
        data={SAMPLE_TASKS_DATA}
        onSelectTask={onSelectTask}
        onOpenArtifact={onOpenArtifact}
      />,
    );

    expect(document.querySelectorAll('[data-slot="agent-tasks-project-group"]').length).toBe(2);
    expect(document.querySelectorAll('[data-slot="agent-tasks-progress-ring"]').length).toBe(2);
    expect(screen.getByText(/正在核对第三季度数据/)).toBeTruthy();

    await user.click(document.querySelector('[data-filter="waiting_review"]') as HTMLElement);
    expect(document.querySelector('[data-task-id="tsk-q3-check"]')).toBeNull();
    expect(document.querySelector('[data-task-id="tsk-draft-review"]')).toBeTruthy();

    await user.click(document.querySelector('[data-filter="all"]') as HTMLElement);
    await user.type(screen.getByRole("searchbox", { name: "搜索任务" }), "第三季度");
    expect(document.querySelector('[data-task-id="tsk-q3-check"]')).toBeTruthy();
    expect(document.querySelector('[data-task-id="tsk-draft-review"]')).toBeNull();

    await user.click(document.querySelector('[data-task-id="tsk-q3-check"]') as HTMLElement);
    expect(onSelectTask).toHaveBeenCalledWith(expect.objectContaining({ id: "tsk-q3-check" }));
    expect(document.querySelector('[data-slot="agent-tasks-drawer"]')).toBeTruthy();
    expect(screen.getByText("复核跨期确认项")).toBeTruthy();

    await user.click(document.querySelector('[data-artifact-id="art-sheet"]') as HTMLElement);
    expect(onOpenArtifact).toHaveBeenCalledWith(
      expect.objectContaining({ id: "art-sheet" }),
      expect.objectContaining({ id: "tsk-q3-check" }),
    );

    await user.click(screen.getByRole("button", { name: "关闭任务过程抽屉" }));
    expect(document.querySelector('[data-slot="agent-tasks-drawer"]')).toBeNull();
  });

  it("支持 shell='inset' 外壳包裹与自定义数值格式化", () => {
    render(
      <AgentTasksScreen
        data={SAMPLE_TASKS_DATA}
        formatValue={(v: number) => `T${v}`}
        shell="inset"
        shellData={{
          workspace: { name: "Nova Ops" },
          navItems: [{ id: "tasks", label: "任务清单" }],
        }}
      />,
    );

    expect(document.querySelector('[data-slot="app-shell"]')?.getAttribute("data-frame")).toBe(
      "inset",
    );
    expect(screen.getAllByText("T1 项任务").length).toBeGreaterThan(0);
  });

  it("支持 adapter、数据状态切换与自定义 labels", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <AgentTasksScreen
        data={{
          heading: "法务协作清单",
          items: [
            {
              uid: "k-1",
              group: "合规审查",
              name: "审核新供应商协议",
              note: "等待法务复核",
              pct: 45,
            },
          ],
        }}
        adapter={(raw: {
          heading: string;
          items: { uid: string; group: string; name: string; note: string; pct: number }[];
        }): AgentTasksScreenData => ({
          title: raw.heading,
          projects: [{ id: "grp-1", name: raw.items[0]?.group ?? "默认分组" }],
          tasks: raw.items.map((item) => ({
            id: item.uid,
            projectId: "grp-1",
            title: item.name,
            status: "waiting_review",
            statusSummary: item.note,
            progressPercent: item.pct,
            updatedAtLabel: "刚刚",
            steps: [],
            artifacts: [],
          })),
        })}
        labels={{ statusWaitingReview: "待复核" }}
      />,
    );

    expect(screen.getByText("法务协作清单")).toBeTruthy();
    expect(screen.getAllByText("待复核").length).toBeGreaterThan(0);

    rerender(
      <AgentTasksScreen
        data={SAMPLE_TASKS_DATA}
        status="error"
        error="任务列表同步失败"
        onRetry={onRetry}
        labels={{ retry: "重新同步任务" }}
      />,
    );

    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重新同步任务" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
