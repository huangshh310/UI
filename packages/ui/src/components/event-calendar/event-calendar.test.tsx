import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EventCalendar } from "../../index.js";
import type { CalendarEvent, EventCalendarView } from "../../index.js";

afterEach(cleanup);

const SAMPLE_EVENTS: CalendarEvent[] = [
  {
    id: "ev-1",
    title: "青釉窑变试烧复盘",
    start: new Date(2026, 4, 12, 10, 0),
    end: new Date(2026, 4, 12, 11, 30),
    tone: "signal",
    location: "南翼三号窑房",
    category: "工艺评审",
    description: "核对高温还原氛围曲线与釉面开片纹理。",
  },
  {
    id: "ev-2",
    title: "秋展动线灯光预演",
    start: new Date(2026, 4, 14, 14, 0),
    end: new Date(2026, 4, 14, 16, 0),
    tone: "info",
    location: "主展厅 B 区",
    category: "布展",
  },
  {
    id: "ev-3",
    title: "全天：器物摄影棚拍",
    start: new Date(2026, 4, 15, 0, 0),
    end: new Date(2026, 4, 15, 23, 59),
    allDay: true,
    tone: "success",
    location: "自然光影棚",
  },
];

describe("EventCalendar", () => {
  it("渲染月视图标题与日程胶囊，并支持点击查看日程详情", async () => {
    const user = userEvent.setup();
    const onEventClick = vi.fn<(ev: CalendarEvent) => void>();

    render(
      <EventCalendar
        events={SAMPLE_EVENTS}
        defaultDate={new Date(2026, 4, 12)}
        onEventClick={onEventClick}
      />,
    );

    expect(screen.getByText(/2026年5月/)).toBeTruthy();
    const eventBtn = screen.getByRole("button", { name: /青釉窑变试烧复盘/ });
    expect(eventBtn).toBeTruthy();

    await user.click(eventBtn);
    expect(onEventClick).toHaveBeenCalledWith(SAMPLE_EVENTS[0]);
    expect(screen.getByText("南翼三号窑房")).toBeTruthy();
  });

  it("支持月 / 周 / 日 / 议程四种视图切换与前后翻页", async () => {
    const user = userEvent.setup();
    const onViewChange = vi.fn<(view: EventCalendarView) => void>();

    render(
      <EventCalendar
        events={SAMPLE_EVENTS}
        defaultDate={new Date(2026, 4, 12)}
        onViewChange={onViewChange}
      />,
    );

    await user.click(screen.getByRole("button", { name: "周" }));
    expect(onViewChange).toHaveBeenCalledWith("week");
    expect(screen.getByRole("button", { name: "周" }).getAttribute("aria-pressed")).toBe("true");

    await user.click(screen.getByRole("button", { name: "日" }));
    expect(onViewChange).toHaveBeenCalledWith("day");
    expect(screen.getByText("青釉窑变试烧复盘")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "议程" }));
    expect(onViewChange).toHaveBeenCalledWith("agenda");
    expect(screen.getByText("秋展动线灯光预演")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "月" }));
    await user.click(screen.getByRole("button", { name: "下一期" }));
    expect(screen.getByText(/2026年6月/)).toBeTruthy();
  });

  it("提供 onCreateEvent 时展示新建日程按钮并触发回调", async () => {
    const user = userEvent.setup();
    const onCreateEvent = vi.fn<(date: Date) => void>();

    render(
      <EventCalendar
        events={SAMPLE_EVENTS}
        defaultDate={new Date(2026, 4, 12)}
        onCreateEvent={onCreateEvent}
      />,
    );

    await user.click(screen.getByRole("button", { name: "新建日程" }));
    expect(onCreateEvent).toHaveBeenCalledTimes(1);
  });
});
