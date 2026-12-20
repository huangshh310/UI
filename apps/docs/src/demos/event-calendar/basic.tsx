"use client";

import { useState } from "react";
import { EventCalendar, type EventCalendarItem } from "@matt-ui/ui";
import { STUDIO_EVENTS } from "./data";

export default function EventCalendarBasicDemo() {
  const [events, setEvents] = useState<EventCalendarItem[]>(STUDIO_EVENTS);

  const handleCreate = (anchor: Date) => {
    const seq = events.length + 1;
    const created: EventCalendarItem = {
      id: `studio-new-${seq}`,
      title: `临时工艺加场 #${seq}`,
      start: new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate(), 16, 0),
      end: new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate(), 17, 30),
      tone: "info",
      location: "一号拉坯台",
      category: "加场",
      description: "通过快捷「新建日程」即时写入工作室排期表。",
    };
    setEvents((prev) => [...prev, created]);
  };

  return (
    <div className="w-full max-w-5xl">
      <EventCalendar
        aria-label="工作室排期日历"
        data={events}
        defaultDate={new Date(2026, 4, 12)}
        today={new Date(2026, 4, 12)}
        onCreateEvent={handleCreate}
      />
    </div>
  );
}
