import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ScheduleCalendar, type ScheduleCalendarEvent } from "./index.js";

afterEach(cleanup);

const SAMPLE_EVENTS: readonly ScheduleCalendarEvent[] = [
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

describe("ScheduleCalendar", () => {
  it("支持日/周/月/年四视图切换、日期步进与今天重置", () => {
    render(
      <ScheduleCalendar
        defaultDate="2026-02-04"
        defaultView="week"
        events={SAMPLE_EVENTS}
        today="2026-02-04"
      />,
    );

    expect(screen.getByText("2026 年 2 月 2 – 8 日")).toBeDefined();
    const todayBtn = screen.getByRole("button", { name: "今天" });
    expect((todayBtn as HTMLButtonElement).disabled).toBe(true);

    fireEvent.click(screen.getByRole("button", { name: "下一周" }));
    expect(screen.getByText("2026 年 2 月 9 – 15 日")).toBeDefined();
    expect((todayBtn as HTMLButtonElement).disabled).toBe(false);

    fireEvent.click(todayBtn);
    expect(screen.getByText("2026 年 2 月 2 – 8 日")).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: "月" }));
    expect(screen.getByText("2026 年 2 月")).toBeDefined();
    fireEvent.click(screen.getByRole("button", { name: "2026年2月4日，2 项日程" }));
    expect(screen.getByText("2026 年 2 月 4 日 周三")).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: "年" }));
    expect(screen.getByText("2026 年")).toBeDefined();
  });

  it("在日视图中支持点击事件切换右侧详情卡片，并拦截非法协议链接", () => {
    const clicked: string[] = [];
    render(
      <ScheduleCalendar
        defaultDate="2026-02-04"
        defaultView="day"
        events={SAMPLE_EVENTS}
        onEventClick={(ev) => clicked.push(ev.id)}
        today="2026-02-04"
      />,
    );

    const roadmapBtn = screen.getByRole("button", { name: "路线图评审" });
    fireEvent.click(roadmapBtn);
    expect(clicked).toEqual(["roadmap"]);
    expect(roadmapBtn.getAttribute("aria-pressed")).toBe("true");
    expect(screen.getAllByRole("link", { name: "加入 Zoom" }).length).toBeGreaterThanOrEqual(1);

    fireEvent.click(screen.getByRole("button", { name: "下一日" }));
    expect(screen.queryByRole("link", { name: "危险链接" })).toBeNull();
  });
});
