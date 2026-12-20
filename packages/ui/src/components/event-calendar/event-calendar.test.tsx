import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EventCalendar } from "../../index.js";
import type { EventCalendarItem, EventCalendarView } from "../../index.js";

afterEach(cleanup);

const SAMPLE_EVENTS: EventCalendarItem[] = [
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
    const onEventClick = vi.fn<(ev: EventCalendarItem) => void>();

    render(
      <EventCalendar
        data={SAMPLE_EVENTS}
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
        data={SAMPLE_EVENTS}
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
        data={SAMPLE_EVENTS}
        defaultDate={new Date(2026, 4, 12)}
        onCreateEvent={onCreateEvent}
      />,
    );

    await user.click(screen.getByRole("button", { name: "新建日程" }));
    expect(onCreateEvent).toHaveBeenCalledTimes(1);
  });

  it("通过 adapter 把自有接口数据转换为日程，formatDate 覆盖日期格式", () => {
    interface ApiEvent {
      key: string;
      name: string;
      startsAt: string;
    }
    const rows: ApiEvent[] = [{ key: "a", name: "Kiln review", startsAt: "2026-05-12T10:00:00" }];
    render(
      <EventCalendar
        data={rows}
        adapter={(source: ApiEvent[]) =>
          source.map((row) => ({ id: row.key, title: row.name, start: new Date(row.startsAt) }))
        }
        today={new Date(2026, 4, 12)}
        formatDate={(date, format) =>
          format === "month" ? `${date.getFullYear()}-${date.getMonth() + 1}` : "x"
        }
      />,
    );
    expect(screen.getByText("2026-5")).toBeTruthy();
    expect(screen.getByRole("button", { name: /Kiln review/ })).toBeTruthy();
  });

  it("未传 defaultDate 时以 today 作为初始日期与回到今天的目标", async () => {
    const user = userEvent.setup();
    const onDateChange = vi.fn<(date: Date) => void>();
    render(
      <EventCalendar
        data={SAMPLE_EVENTS}
        today={new Date(2026, 8, 3)}
        onDateChange={onDateChange}
      />,
    );
    expect(screen.getByText("2026年9月")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "下一期" }));
    await user.click(screen.getByRole("button", { name: "今天" }));
    expect(onDateChange).toHaveBeenLastCalledWith(new Date(2026, 8, 3));
    expect(screen.getByText("2026年9月")).toBeTruthy();
  });

  it("空、加载与错误态保留工具栏，错误态可重试", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(<EventCalendar today={new Date(2026, 4, 12)} />);
    expect(screen.getByText("暂无日程")).toBeTruthy();
    expect(screen.getByRole("button", { name: "今天" })).toBeTruthy();

    rerender(<EventCalendar status="loading" today={new Date(2026, 4, 12)} />);
    expect(screen.getByRole("article", { name: "事件日程表" }).getAttribute("aria-busy")).toBe(
      "true",
    );

    rerender(
      <EventCalendar
        status="error"
        error="日程服务不可用"
        onRetry={onRetry}
        today={new Date(2026, 4, 12)}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("日程服务不可用");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("受控选中日程：点击只回调 onSelectedEventChange，由外部 id 决定详情", async () => {
    const user = userEvent.setup();
    const onSelectedEventChange = vi.fn<(id: string | null) => void>();
    const { rerender } = render(
      <EventCalendar
        data={SAMPLE_EVENTS}
        today={new Date(2026, 4, 12)}
        selectedEventId={null}
        onSelectedEventChange={onSelectedEventChange}
      />,
    );
    await user.click(screen.getByRole("button", { name: /青釉窑变试烧复盘/ }));
    expect(onSelectedEventChange).toHaveBeenLastCalledWith("ev-1");
    expect(screen.queryByText("南翼三号窑房")).toBeNull();

    rerender(
      <EventCalendar
        data={SAMPLE_EVENTS}
        today={new Date(2026, 4, 12)}
        selectedEventId="ev-2"
        onSelectedEventChange={onSelectedEventChange}
      />,
    );
    expect(screen.getByText("主展厅 B 区")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "关闭日程详情" }));
    expect(onSelectedEventChange).toHaveBeenLastCalledWith(null);
  });

  it("labels 覆盖内部文案", () => {
    render(
      <EventCalendar
        data={SAMPLE_EVENTS}
        today={new Date(2026, 4, 12)}
        onCreateEvent={() => {}}
        labels={{ today: "Today", createEvent: "New event", viewWeek: "Week" }}
      />,
    );
    expect(screen.getByRole("button", { name: "Today" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "New event" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Week" })).toBeTruthy();
  });
});
