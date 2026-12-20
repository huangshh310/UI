import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ScheduleCalendar,
  type ScheduleCalendarData,
  type ScheduleCalendarEvent,
  type ScheduleCalendarView,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_EVENTS: ScheduleCalendarData = [
  {
    id: "standup",
    title: "晨会同步",
    start: "2026-02-04T09:00",
    end: "2026-02-04T09:20",
    tone: "blue",
  },
  {
    id: "roadmap",
    title: "路线图评审",
    start: "2026-02-04T15:00",
    end: "2026-02-04T16:30",
    tone: "orange",
    people: [{ name: "Lena Lindqvist" }, { name: "Noah Becker" }],
    link: { label: "加入 Zoom", href: "https://zoom.us/j/123456" },
  },
  {
    id: "unsafe-link",
    title: "安全校验测试",
    start: "2026-02-05T10:00",
    end: "2026-02-05T11:00",
    tone: "red",
    link: { label: "危险链接", href: "javascript:alert(1)" },
  },
];

interface CalendarApiResponse {
  items: {
    uid: string;
    subject: string;
    begins: string;
    finishes: string;
    color?: "teal" | "blue";
  }[];
}

describe("ScheduleCalendar", () => {
  it("支持日/周/月/年四视图切换、日期步进与今天重置", async () => {
    const user = userEvent.setup();
    render(
      <ScheduleCalendar
        defaultDate="2026-02-04"
        defaultView="week"
        data={SAMPLE_EVENTS}
        today="2026-02-04"
      />,
    );

    expect(screen.getByText("2026 年 2 月 2 – 8 日")).toBeDefined();
    const todayBtn = screen.getByRole("button", { name: "今天" });
    expect((todayBtn as HTMLButtonElement).disabled).toBe(true);

    await user.click(screen.getByRole("button", { name: "下一周" }));
    expect(screen.getByText("2026 年 2 月 9 – 15 日")).toBeDefined();
    expect((todayBtn as HTMLButtonElement).disabled).toBe(false);

    await user.click(todayBtn);
    expect(screen.getByText("2026 年 2 月 2 – 8 日")).toBeDefined();

    await user.click(screen.getByRole("button", { name: "月" }));
    expect(screen.getByText("2026 年 2 月")).toBeDefined();
    await user.click(screen.getByRole("button", { name: "2026年2月4日，2 项日程" }));
    expect(screen.getByText("2026 年 2 月 4 日 周三")).toBeDefined();

    await user.click(screen.getByRole("button", { name: "年" }));
    expect(screen.getByText("2026 年")).toBeDefined();
  });

  it("在日视图中支持点击事件切换右侧详情卡片、回调载荷并拦截非法协议链接", async () => {
    const user = userEvent.setup();
    const onEventClick = vi.fn<(ev: ScheduleCalendarEvent) => void>();
    render(
      <ScheduleCalendar
        defaultDate="2026-02-04"
        defaultView="day"
        data={SAMPLE_EVENTS}
        onEventClick={onEventClick}
        today="2026-02-04"
      />,
    );

    const roadmapBtn = screen.getByRole("button", { name: "路线图评审" });
    await user.click(roadmapBtn);
    expect(onEventClick).toHaveBeenCalledWith(expect.objectContaining({ id: "roadmap" }));
    expect(roadmapBtn.getAttribute("aria-pressed")).toBe("true");
    expect(screen.getAllByRole("link", { name: "加入 Zoom" }).length).toBeGreaterThanOrEqual(1);

    await user.click(screen.getByRole("button", { name: "下一日" }));
    expect(screen.queryByRole("link", { name: "危险链接" })).toBeNull();
  });

  it("通过 adapter 转换自有日程接口数据并支持 formatDate 与 labels 覆盖", () => {
    const response: CalendarApiResponse = {
      items: [
        {
          uid: "ev-1",
          subject: "Release Sync",
          begins: "2026-02-04T10:00",
          finishes: "2026-02-04T11:00",
          color: "teal",
        },
      ],
    };

    render(
      <ScheduleCalendar
        defaultDate="2026-02-04"
        today="2026-02-04"
        data={response}
        adapter={(src: CalendarApiResponse): ScheduleCalendarData =>
          src.items.map((item) => ({
            id: item.uid,
            title: item.subject,
            start: item.begins,
            end: item.finishes,
            tone: item.color,
          }))
        }
        formatDate={(iso, view) => `${view.toUpperCase()} · ${iso}`}
        labels={{
          today: "Today",
          views: { day: "Day", week: "Week", month: "Month", year: "Year" },
        }}
      />,
    );

    expect(screen.getByText("WEEK · 2026-02-04")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Today" })).toBeTruthy();
    expect(screen.getByText("Release Sync")).toBeTruthy();
  });

  it("支持空态、加载态、错误态及 onRetry，并保持工具栏可见", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { container, rerender } = render(
      <ScheduleCalendar
        defaultDate="2026-02-04"
        today="2026-02-04"
        labels={{ empty: "本周暂无日程" }}
      />,
    );
    expect(screen.getByText("2026 年 2 月 2 – 8 日")).toBeTruthy();
    expect(screen.getByText("本周暂无日程")).toBeTruthy();

    rerender(
      <ScheduleCalendar
        defaultDate="2026-02-04"
        today="2026-02-04"
        status="loading"
        labels={{ loading: "同步日程中" }}
      />,
    );
    const root = container.querySelector('[data-slot="schedule-calendar"]');
    expect(root?.getAttribute("aria-busy")).toBe("true");
    expect(screen.getByText("同步日程中")).toBeTruthy();

    rerender(
      <ScheduleCalendar
        defaultDate="2026-02-04"
        today="2026-02-04"
        status="error"
        error="日历服务暂时不可用"
        onRetry={onRetry}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("日历服务暂时不可用");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("支持受控 view 与 date 状态", async () => {
    const user = userEvent.setup();
    const onViewChange = vi.fn<(view: ScheduleCalendarView) => void>();
    const onDateChange = vi.fn<(date: string) => void>();

    render(
      <ScheduleCalendar
        data={SAMPLE_EVENTS}
        date="2026-02-04"
        view="week"
        today="2026-02-04"
        onViewChange={onViewChange}
        onDateChange={onDateChange}
      />,
    );

    await user.click(screen.getByRole("button", { name: "月" }));
    expect(onViewChange).toHaveBeenCalledWith("month");
    expect(screen.getByRole("button", { name: "周" }).getAttribute("aria-pressed")).toBe("true");

    await user.click(screen.getByRole("button", { name: "下一周" }));
    expect(onDateChange).toHaveBeenCalledWith("2026-02-11");
    expect(screen.getByText("2026 年 2 月 2 – 8 日")).toBeTruthy();
  });
});
