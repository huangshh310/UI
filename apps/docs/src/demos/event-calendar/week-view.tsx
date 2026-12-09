"use client";

import { EventCalendar, type CalendarEvent } from "@matt-ui/ui";

const WEEK_EVENTS: CalendarEvent[] = [
  {
    id: "w-1",
    title: "釉料球磨配比实验",
    start: new Date(2026, 4, 11, 9, 30),
    end: new Date(2026, 4, 11, 11, 30),
    tone: "signal",
    location: "配釉室",
  },
  {
    id: "w-2",
    title: "画册纸张手感盲测",
    start: new Date(2026, 4, 12, 13, 30),
    end: new Date(2026, 4, 12, 15, 0),
    tone: "info",
    location: "平面设计桌",
  },
  {
    id: "w-3",
    title: "素坯修足与落款",
    start: new Date(2026, 4, 13, 10, 0),
    end: new Date(2026, 4, 13, 12, 30),
    tone: "success",
    location: "二号工作台",
  },
  {
    id: "w-4",
    title: "展台亚克力罩验收",
    start: new Date(2026, 4, 15, 16, 0),
    end: new Date(2026, 4, 15, 17, 30),
    tone: "warning",
    location: "主展厅 A 区",
  },
  {
    id: "w-5",
    title: "周末开放日导览",
    start: new Date(2026, 4, 16, 14, 0),
    end: new Date(2026, 4, 16, 17, 0),
    tone: "signal",
    location: "庭院展室",
  },
];

export default function EventCalendarWeekDemo() {
  return (
    <div className="w-full max-w-4xl">
      <EventCalendar
        events={WEEK_EVENTS}
        defaultView="week"
        defaultDate={new Date(2026, 4, 12)}
        today={new Date(2026, 4, 12)}
      />
    </div>
  );
}
