"use client";

import { EventCalendar, type CalendarEvent } from "@matt-ui/ui";

const COMPACT_EVENTS: CalendarEvent[] = [
  {
    id: "cm-1",
    title: "釉面测色",
    start: new Date(2026, 4, 8, 10, 0),
    tone: "signal",
  },
  {
    id: "cm-2",
    title: "样片寄送",
    start: new Date(2026, 4, 12, 14, 0),
    tone: "success",
  },
  {
    id: "cm-3",
    title: "展签校对",
    start: new Date(2026, 4, 19, 11, 0),
    tone: "info",
  },
  {
    id: "cm-4",
    title: "巡检封仓",
    start: new Date(2026, 4, 25, 16, 0),
    tone: "warning",
  },
];

export default function EventCalendarCompactDemo() {
  return (
    <div className="w-full max-w-3xl">
      <EventCalendar
        events={COMPACT_EVENTS}
        size="compact"
        defaultDate={new Date(2026, 4, 12)}
        today={new Date(2026, 4, 12)}
      />
    </div>
  );
}
