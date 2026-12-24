import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  TaskBoard,
  type TaskBoardData,
  type TaskItem,
  type TaskLabelDef,
  type TaskPerson,
  type TaskStatusColumn,
} from "../../index.js";

const STATUSES: readonly TaskStatusColumn[] = [
  { id: "todo", label: "待办", icon: "todo" },
  { id: "review", label: "评审中", icon: "review" },
  { id: "progress", label: "进行中", icon: "progress" },
  { id: "done", label: "已完成", icon: "done" },
];

const LABELS: readonly TaskLabelDef[] = [
  { id: "web", label: "官网", color: "#2563eb" },
  { id: "billing", label: "计费", color: "#7c3aed" },
  { id: "bug", label: "缺陷", color: "#dc2626" },
];

const PEOPLE: readonly TaskPerson[] = [
  { id: "lin", name: "林澈", tint: "#2563eb" },
  { id: "zhou", name: "周宁", tint: "#059669" },
];

const TASKS: readonly TaskItem[] = [
  {
    id: "t1",
    key: "NW-214",
    title: "上线发布页横幅视觉与交互走查",
    status: "todo",
    priority: 2,
    estimate: "M",
    labels: ["web"],
    assignee: "lin",
    created: "10月2日",
  },
  {
    id: "t2",
    key: "NW-209",
    title: "修复年付账单币种舍入误差",
    status: "todo",
    priority: 3,
    labels: ["billing", "bug"],
    assignee: "zhou",
    dueIn: 2,
    created: "9月28日",
  },
  {
    id: "t3",
    key: "NW-221",
    title: "审阅新套餐引导文案",
    status: "review",
    priority: 2,
    labels: ["web"],
    assignee: "lin",
    subtasks: { done: 2, total: 4 },
    pullRequest: "#412",
    created: "10月2日",
  },
];

describe("TaskBoard", () => {
  afterEach(() => {
    cleanup();
  });

  it("渲染面包屑、收藏星标、四列状态看板、搜索与标签筛选以及紧凑模式", () => {
    const { container } = render(
      <TaskBoard
        path={["北风协作", "发布计划", "迭代 12"]}
        statuses={STATUSES}
        labels={LABELS}
        people={PEOPLE}
        tasks={TASKS}
      />,
    );

    expect(screen.getByText("迭代 12").getAttribute("aria-current")).toBe("page");
    expect(screen.getByText("3 项任务")).toBeTruthy();

    const starBtn = screen.getByRole("button", { name: "添加到收藏" });
    fireEvent.click(starBtn);
    expect(starBtn.getAttribute("aria-pressed")).toBe("true");

    const searchInput = screen.getByRole("searchbox", { name: "搜索任务" });
    fireEvent.change(searchInput, { target: { value: "账单" } });
    expect(screen.getByText("1 / 3 项任务")).toBeTruthy();
    fireEvent.change(searchInput, { target: { value: "" } });

    fireEvent.click(screen.getByRole("button", { name: /筛选/ }));
    fireEvent.click(screen.getByRole("menuitemcheckbox", { name: "计费" }));
    expect(screen.getByText("1 / 3 项任务")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "清除筛选" }));
    expect(screen.getByText("3 项任务")).toBeTruthy();

    const compactBtn = screen.getByRole("button", { name: "紧凑" });
    fireEvent.click(compactBtn);
    expect(container.querySelector("[data-compact='true']")).not.toBeNull();
  });

  it("支持列内行内新建任务、打开详情抽屉切换状态跨列移动及删除任务", () => {
    const onChange = vi.fn<(tasks: TaskItem[]) => void>();
    render(
      <TaskBoard
        statuses={STATUSES}
        labels={LABELS}
        people={PEOPLE}
        tasks={TASKS}
        onChange={onChange}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "向「待办」新建任务" }));
    const input = screen.getByPlaceholderText("输入任务标题并回车");
    fireEvent.change(input, { target: { value: "补充结算接口压测" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(screen.getByText("补充结算接口压测")).toBeTruthy();
    expect(screen.getByText("4 项任务")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /修复年付账单币种舍入误差/ }));
    expect(screen.getByRole("dialog")).toBeTruthy();

    fireEvent.click(screen.getByRole("radio", { name: "评审中" }));
    expect(onChange).toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "删除任务" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByText("3 项任务")).toBeTruthy();
  });

  it("支持通过 adapter 接入外部数据以及空态与错误重试视图", () => {
    interface SprintPayload {
      boardPath: string[];
      items: { uid: string; code: string; name: string; col: string }[];
    }

    const payload: SprintPayload = {
      boardPath: ["研发中心", "核心平台"],
      items: [{ uid: "1", code: "CORE-1", name: "重构配置中心热更新", col: "todo" }],
    };

    const mapData = (source: SprintPayload): TaskBoardData => ({
      path: source.boardPath,
      statuses: STATUSES,
      tasks: source.items.map((item) => ({
        id: item.uid,
        key: item.code,
        title: item.name,
        status: item.col,
        priority: 2,
        labels: [],
        created: "10月1日",
      })),
    });

    render(<TaskBoard data={payload} adapter={mapData} />);
    expect(screen.getByText("重构配置中心热更新")).toBeTruthy();

    const onRetry = vi.fn<() => void>();
    const { rerender } = render(<TaskBoard statuses={STATUSES} tasks={[]} status="empty" />);
    expect(screen.getByText("暂无看板任务")).toBeTruthy();

    rerender(
      <TaskBoard
        statuses={STATUSES}
        tasks={[]}
        status="error"
        error="看板拉取失败"
        onRetry={onRetry}
      />,
    );
    expect(screen.getByText("看板拉取失败")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
