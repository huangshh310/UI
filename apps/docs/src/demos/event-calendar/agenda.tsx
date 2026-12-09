"use client";

import { EventCalendar, type CalendarEvent } from "@matt-ui/ui";

const AGENDA_EVENTS: CalendarEvent[] = [
  {
    id: "a-1",
    title: "春季陶艺驻留开营仪式",
    start: new Date(2026, 4, 4, 10, 0),
    end: new Date(2026, 4, 4, 12, 0),
    tone: "signal",
    location: "山谷驻留馆",
    category: "公开活动",
  },
  {
    id: "a-2",
    title: "柴窑装窑与点火守夜",
    start: new Date(2026, 4, 10, 18, 0),
    end: new Date(2026, 4, 10, 23, 30),
    tone: "warning",
    location: "龙窑坡",
    category: "窑事",
  },
  {
    id: "a-3",
    title: "开窑品鉴与编号建档",
    start: new Date(2026, 4, 17, 9, 0),
    end: new Date(2026, 4, 17, 12, 30),
    tone: "success",
    location: "档案室",
    category: "入藏",
  },
  {
    id: "a-4",
    title: "对谈：器物、触感与日常节律",
    start: new Date(2026, 4, 24, 15, 0),
    end: new Date(2026, 4, 24, 17, 0),
    tone: "info",
    location: "阶梯放映厅",
    category: "沙龙",
  },
];

export default function EventCalendarAgendaDemo() {
  return (
    <div className="w-full max-w-3xl">
      <EventCalendar
        events={AGENDA_EVENTS}
        defaultView="agenda"
        defaultDate={new Date(2026, 4, 12)}
        today={new Date(2026, 4, 12)}
        heading="2026年5月 · 驻留议程清单"
      />
    </div>
  );
}
