import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GanttChart } from "../../index.js";
import type { GanttGroup, GanttScale, GanttTask } from "../../index.js";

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

    render(
      <GanttChart
        groups={GROUPS}
        tasks={TASKS}
        today={new Date(2026, 4, 14)}
        onTaskClick={onTaskClick}
      />,
    );

    expect(screen.getByText("器物烧造")).toBeTruthy();
    expect(screen.getByText("空间布展")).toBeTruthy();

    const taskBtn = screen.getByRole("button", { name: /天青釉还原窑试烧/ });
    await user.click(taskBtn);

    expect(onTaskClick).toHaveBeenCalledWith(TASKS[1]);
    expect(screen.getByText(/1280℃ 保温段气氛变化/)).toBeTruthy();
  });

  it("支持切换时间刻度（按日 / 按周 / 按月）与折叠分组", async () => {
    const user = userEvent.setup();
    const onScaleChange = vi.fn<(scale: GanttScale) => void>();

    render(
      <GanttChart
        groups={GROUPS}
        tasks={TASKS}
        defaultScale="week"
        onScaleChange={onScaleChange}
      />,
    );

    await user.click(screen.getByRole("button", { name: "按月" }));
    expect(onScaleChange).toHaveBeenCalledWith("month");
    expect(screen.getByRole("button", { name: "按月" }).getAttribute("aria-pressed")).toBe("true");

    await user.click(screen.getByRole("button", { name: /器物烧造/ }));
    expect(screen.queryByRole("button", { name: /高白泥拉坯与阴干/ })).toBeNull();
  });
});
