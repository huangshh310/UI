import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  KanbanBoardScreen,
  type KanbanBoardData,
  type KanbanIssue,
  type KanbanMoveIssuePayload,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_KANBAN_DATA: KanbanBoardData = {
  title: "研发迭代任务看板",
  subtitle: "Sprint 24 核心交付跟踪",
  columns: [
    { id: "todo", title: "待处理", tone: "neutral" },
    { id: "in-progress", title: "进行中", tone: "primary" },
    { id: "review", title: "待评审", tone: "warning" },
    { id: "done", title: "已完成", tone: "success" },
  ],
  issues: [
    {
      id: "iss-1",
      key: "ENG-101",
      title: "补齐支付对账重试队列",
      description: "失败任务按指数退避重试，超过 5 次进入人工处理。",
      columnId: "todo",
      priority: "urgent",
      assignee: "陈岚",
      dueDate: "2026-08-14",
      tags: ["后端", "高优"],
    },
    {
      id: "iss-2",
      key: "ENG-102",
      title: "重构筛选器键盘导航",
      columnId: "in-progress",
      priority: "high",
      assignee: "林澈",
      dueDate: "2026-08-18",
      tags: ["前端"],
    },
    {
      id: "iss-3",
      key: "ENG-103",
      title: "补充发布脚本校验说明",
      columnId: "done",
      priority: "low",
      assignee: "沈知行",
      dueDate: "2026-08-22",
    },
  ],
};

describe("KanbanBoardScreen", () => {
  it("支持看板与列表双视图切换、优先级筛选、跨列移动与选中任务回调", async () => {
    const user = userEvent.setup();
    const onSelectIssue = vi.fn<(id: string) => void>();
    const onMoveIssue = vi.fn<(payload: KanbanMoveIssuePayload) => void>();

    render(
      <KanbanBoardScreen
        data={SAMPLE_KANBAN_DATA}
        onSelectIssue={onSelectIssue}
        onMoveIssue={onMoveIssue}
      />,
    );

    expect(screen.getByText("补齐支付对账重试队列")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "紧急" }));
    expect(screen.getByText("补齐支付对账重试队列")).toBeTruthy();
    expect(screen.queryByText("重构筛选器键盘导航")).toBeNull();

    await user.click(screen.getByRole("button", { name: "全部" }));
    await user.click(screen.getByRole("button", { name: /ENG-102/ }));
    expect(onSelectIssue).toHaveBeenCalledWith("iss-2");

    await user.click(
      screen.getByRole("button", { name: "将 补齐支付对账重试队列 移至下一列（进行中）" }),
    );
    expect(onMoveIssue).toHaveBeenCalledWith(
      expect.objectContaining({
        issueId: "iss-1",
        fromColumnId: "todo",
        toColumnId: "in-progress",
      }),
    );

    await user.click(screen.getByRole("button", { name: "列表" }));
    expect(document.querySelector('[data-slot="kanban-list-view"]')).toBeTruthy();
    expect(screen.getByRole("table")).toBeTruthy();
  });

  it("支持新建任务与 shell='inset' 包装", async () => {
    const user = userEvent.setup();
    const onCreateIssue = vi.fn<(issue: KanbanIssue) => void>();

    render(
      <KanbanBoardScreen
        data={SAMPLE_KANBAN_DATA}
        shell="inset"
        shellData={{
          workspace: { name: "Nova Studio" },
          navItems: [{ id: "board", label: "任务看板" }],
        }}
        onCreateIssue={onCreateIssue}
      />,
    );

    expect(document.querySelector('[data-slot="app-shell"]')?.getAttribute("data-frame")).toBe(
      "inset",
    );

    await user.click(screen.getByRole("button", { name: "新建任务" }));
    await user.type(screen.getByLabelText("任务标题"), "排查导出任务内存占用");
    await user.selectOptions(screen.getByLabelText("优先级"), "high");
    await user.click(screen.getByRole("button", { name: "创建任务" }));

    expect(onCreateIssue).toHaveBeenCalledWith(
      expect.objectContaining({ title: "排查导出任务内存占用", priority: "high" }),
    );
    expect(screen.getAllByText("排查导出任务内存占用").length).toBeGreaterThan(0);
  });

  it("支持 adapter、数据状态切换与自定义 labels", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <KanbanBoardScreen
        data={{
          sprint: "外部迭代流",
          tasks: [{ id: "t1", code: "OPS-1", name: "演练主备切换", level: "high" as const }],
        }}
        adapter={(raw: {
          sprint: string;
          tasks: { id: string; code: string; name: string; level: "high" }[];
        }): KanbanBoardData => ({
          title: raw.sprint,
          columns: [{ id: "open", title: "待办", tone: "primary" }],
          issues: raw.tasks.map((task) => ({
            id: task.id,
            key: task.code,
            title: task.name,
            columnId: "open",
            priority: task.level,
          })),
        })}
        labels={{ createIssue: "新增工作项" }}
      />,
    );

    expect(screen.getByText("外部迭代流")).toBeTruthy();
    expect(screen.getByRole("button", { name: "新增工作项" })).toBeTruthy();

    rerender(
      <KanbanBoardScreen
        data={SAMPLE_KANBAN_DATA}
        status="error"
        error="看板数据同步失败"
        onRetry={onRetry}
        labels={{ retry: "重新拉取看板" }}
      />,
    );

    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重新拉取看板" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
