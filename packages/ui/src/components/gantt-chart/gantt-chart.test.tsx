import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  GanttChart,
  type GanttChartData,
  type GanttGroup,
  type GanttScale,
  type GanttTask,
} from "../../index.js";

afterEach(cleanup);

const GROUPS: GanttGroup[] = [
  { id: "craft", label: "器物烧造", subtitle: "素坯与釉料阶段" },
  { id: "show", label: "空间布展", subtitle: "展台与照明" },
];

const TASKS: GanttTask[] = [
  {
    id: "t-1",
    groupId: "craft",
    title: "高白泥拉坯与阴干",
    start: new Date(2026, 4, 1),
    end: new Date(2026, 4, 9),
    progress: 100,
    tone: "success",
    assignee: "林砚",
  },
  {
    id: "t-2",
    groupId: "craft",
    title: "天青釉还原窑试烧",
    start: new Date(2026, 4, 8),
    end: new Date(2026, 4, 18),
    progress: 65,
    tone: "signal",
    assignee: "沈陶",
    note: "重点记录 1280℃ 保温段气氛变化",
  },
  {
    id: "t-3",
    groupId: "show",
    title: "策展开幕预展",
    start: new Date(2026, 4, 24),
    end: new Date(2026, 4, 24),
    milestone: true,
    tone: "warning",
    assignee: "周白",
  },
];

describe("GanttChart", () => {
  it("渲染分组泳道、任务条、进度百分比与里程碑，并支持点击任务查看详情", async () => {
    const user = userEvent.setup();
    const onTaskClick = vi.fn<(task: GanttTask) => void>();
    const onSelectedTaskChange = vi.fn<(id: string | null) => void>();

    render(
      <GanttChart
        data={{ groups: GROUPS, tasks: TASKS }}
        today={new Date(2026, 4, 14)}
        onTaskClick={onTaskClick}
        onSelectedTaskChange={onSelectedTaskChange}
      />,
    );

    expect(screen.getByText("器物烧造")).toBeTruthy();
    expect(screen.getByText("空间布展")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /天青釉还原窑试烧/ }));
    expect(onTaskClick).toHaveBeenCalledWith(TASKS[1]);
    expect(onSelectedTaskChange).toHaveBeenCalledWith("t-2");
    expect(screen.getByText(/1280℃ 保温段气氛变化/)).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "关闭任务详情" }));
    expect(onSelectedTaskChange).toHaveBeenLastCalledWith(null);
    expect(screen.queryByText(/1280℃ 保温段气氛变化/)).toBeNull();
  });

  it("支持受控与非受控刻度切换、分组折叠与选中状态", async () => {
    const user = userEvent.setup();
    const onScaleChange = vi.fn<(scale: GanttScale) => void>();
    const onCollapsedGroupsChange = vi.fn<(ids: string[]) => void>();
    const onSelectedTaskChange = vi.fn<(id: string | null) => void>();

    render(
      <GanttChart
        data={{ groups: GROUPS, tasks: TASKS }}
        defaultScale="week"
        selectedTaskId="t-2"
        onScaleChange={onScaleChange}
        onCollapsedGroupsChange={onCollapsedGroupsChange}
        onSelectedTaskChange={onSelectedTaskChange}
      />,
    );

    expect(screen.getByText(/1280℃ 保温段气氛变化/)).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "按月" }));
    expect(onScaleChange).toHaveBeenCalledWith("month");
    expect(screen.getByRole("button", { name: "按月" }).getAttribute("aria-pressed")).toBe("true");

    await user.click(screen.getByRole("button", { name: /器物烧造/ }));
    expect(onCollapsedGroupsChange).toHaveBeenCalledWith(["craft"]);
    expect(screen.queryByRole("button", { name: /高白泥拉坯与阴干/ })).toBeNull();

    await user.click(screen.getByRole("button", { name: "关闭任务详情" }));
    expect(onSelectedTaskChange).toHaveBeenCalledWith(null);
  });

  it("支持空态、加载态、错误态、重试回调、adapter 转换与 labels/format 覆盖", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const view = render(<GanttChart heading="版本排期" />);
    expect(screen.getByText("版本排期")).toBeTruthy();
    expect(screen.getByText("暂无数据")).toBeTruthy();

    view.rerender(<GanttChart heading="版本排期" status="loading" />);
    expect(screen.getByText("加载中")).toBeTruthy();

    view.rerender(
      <GanttChart heading="版本排期" status="error" error="排期服务不可用" onRetry={onRetry} />,
    );
    expect(screen.getByRole("alert")).toBeTruthy();
    expect(screen.getByText("排期服务不可用")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);

    interface RawPlan {
      milestones: { key: string; name: string; begin: string; finish: string; donePct: number }[];
    }
    const raw: RawPlan = {
      milestones: [
        { key: "m1", name: "API Freeze", begin: "2026-05-02", finish: "2026-05-12", donePct: 75 },
      ],
    };
    view.rerender(
      <GanttChart
        heading="Release Plan"
        data={raw}
        selectedTaskId="m1"
        adapter={(src): GanttChartData => ({
          tasks: src.milestones.map((m) => ({
            id: m.key,
            title: m.name,
            start: new Date(m.begin),
            end: new Date(m.finish),
            progress: m.donePct,
          })),
        })}
        formatDate={(d) => `${d.getUTCFullYear()}.${d.getUTCMonth() + 1}.${d.getUTCDate()}`}
        formatValue={(p) => `${p}pts`}
        labels={{
          taskColumn: "Deliverables",
          scaleDay: "Day",
          scaleWeek: "Week",
          scaleMonth: "Month",
          progress: (v) => `Done ${v}`,
        }}
      />,
    );

    expect(screen.getByText("Deliverables")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Day" })).toBeTruthy();
    expect(screen.getByText("Done 75pts")).toBeTruthy();
  });
});
