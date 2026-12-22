import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ScheduleScreen,
  type AppShellData,
  type ScheduleMeeting,
  type ScheduleNavDirection,
  type ScheduleScreenData,
  type ScheduleViewMode,
} from "../../index.js";

afterEach(cleanup);

const SCHEDULE_SAMPLE: ScheduleScreenData = {
  title: "会议日程工作台",
  timezoneLabel: "UTC+08:00",
  anchorDate: "2026-12-22",
  meetings: [
    {
      id: "mtg-1",
      title: "季度产品路线评审",
      date: "2026-12-22",
      startTime: "10:00",
      endTime: "11:00",
      startsInMinutes: 15,
      upcoming: true,
      location: "线上会议室 A",
      joinUrl: "https://meet.nova.example/q4-roadmap",
      summary: "同步下一季度核心交付里程碑与资源配比。",
      attendees: [
        { id: "att-1", name: "林澈", role: "产品负责人", status: "accepted" },
        { id: "att-2", name: "周砚", role: "研发架构师", status: "pending" },
      ],
      agenda: [
        { id: "ag-1", title: "复盘本季度关键指标", duration: "15 分钟", completed: true },
        { id: "ag-2", title: "确认 Q1 迭代优先级", duration: "30 分钟" },
      ],
    },
    {
      id: "mtg-2",
      title: "安全合规外链巡检",
      date: "2026-12-23",
      startTime: "14:00",
      endTime: "15:00",
      upcoming: true,
      joinUrl: "javascript:alert(1)",
      location: "3F 会议室",
    },
  ],
};

const SHELL_DATA: AppShellData = {
  workspace: { name: "Nova Studio", monogram: "N" },
  navItems: [{ id: "schedule", label: "日程" }],
};

describe("ScheduleScreen", () => {
  it("渲染即将开始会议条、支持日/周/月/年切换与翻页、并展开会议详情与拦截不安全入会链接", async () => {
    const user = userEvent.setup();
    const onSelectMeeting = vi.fn<(meeting: ScheduleMeeting | null) => void>();
    const onJoinMeeting = vi.fn<(meeting: ScheduleMeeting) => void>();
    const onCreateMeeting = vi.fn<(contextDate: string) => void>();
    const onViewChange = vi.fn<(view: ScheduleViewMode) => void>();
    const onNavigatePeriod =
      vi.fn<(direction: ScheduleNavDirection, nextDate: string, view: ScheduleViewMode) => void>();

    render(
      <ScheduleScreen
        data={SCHEDULE_SAMPLE}
        onSelectMeeting={onSelectMeeting}
        onJoinMeeting={onJoinMeeting}
        onCreateMeeting={onCreateMeeting}
        onViewChange={onViewChange}
        onNavigatePeriod={onNavigatePeriod}
      />,
    );

    const safeJoinLink = screen.getByRole("link", { name: "一键入会" });
    expect(safeJoinLink.getAttribute("href")).toBe("https://meet.nova.example/q4-roadmap");
    expect(screen.queryAllByRole("link", { name: "一键入会" })).toHaveLength(1);

    await user.click(screen.getByRole("button", { name: "新建会议" }));
    expect(onCreateMeeting).toHaveBeenCalledWith("2026-12-22");

    await user.click(screen.getByRole("button", { name: "日" }));
    expect(onViewChange).toHaveBeenCalledWith("day");

    await user.click(screen.getByRole("button", { name: "月" }));
    expect(onViewChange).toHaveBeenCalledWith("month");

    await user.click(screen.getByRole("button", { name: "年" }));
    expect(onViewChange).toHaveBeenCalledWith("year");

    await user.click(screen.getByRole("button", { name: "下一周期" }));
    expect(onNavigatePeriod).toHaveBeenCalledWith("next", "2027-12-22", "year");

    const meetingButtons = screen.getAllByRole("button", { name: /季度产品路线评审/ });
    await user.click(meetingButtons[0]!);
    expect(onSelectMeeting).toHaveBeenCalledWith(SCHEDULE_SAMPLE.meetings?.[0]);
    expect(screen.getByText("确认 Q1 迭代优先级")).toBeTruthy();

    const drawerJoinLink = screen.getAllByRole("link", { name: "一键入会" })[0];
    await user.click(drawerJoinLink!);
    expect(onJoinMeeting).toHaveBeenCalledWith(SCHEDULE_SAMPLE.meetings?.[0]);

    await user.click(screen.getByRole("button", { name: "关闭会议详情" }));
    expect(onSelectMeeting).toHaveBeenLastCalledWith(null);
  });

  it("支持 adapter、四态切换、labels 覆盖与 inset 外壳", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <ScheduleScreen
        shell="inset"
        shellData={SHELL_DATA}
        data={{
          day: "2026-12-22",
          events: [{ key: "e1", name: "适配后的站会", start: "09:30", end: "10:00" }],
        }}
        adapter={(raw: {
          day: string;
          events: { key: string; name: string; start: string; end: string }[];
        }) => ({
          title: "适配日程",
          anchorDate: raw.day,
          meetings: raw.events.map((item) => ({
            id: item.key,
            title: item.name,
            date: raw.day,
            startTime: item.start,
            endTime: item.end,
          })),
        })}
      />,
    );

    expect(screen.getByText("适配日程")).toBeTruthy();
    expect(screen.getByText("Nova Studio")).toBeTruthy();

    rerender(<ScheduleScreen status="loading" labels={{ loading: "同步日程中" }} />);
    expect(screen.getByText("同步日程中")).toBeTruthy();

    rerender(<ScheduleScreen status="empty" labels={{ empty: "暂无会议安排" }} />);
    expect(screen.getByText("暂无会议安排")).toBeTruthy();

    rerender(
      <ScheduleScreen
        status="error"
        error="日历服务连接超时"
        onRetry={onRetry}
        labels={{ retry: "重新拉取" }}
      />,
    );
    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重新拉取" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
