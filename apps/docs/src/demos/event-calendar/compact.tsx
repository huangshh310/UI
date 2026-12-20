"use client";

import { EventCalendar } from "@matt-ui/ui";
import { COMPACT_EVENTS } from "./data";

export default function EventCalendarCompactDemo() {
  return (
    <div className="w-full max-w-3xl">
      <EventCalendar
        aria-label="紧凑排期日历"
        data={COMPACT_EVENTS}
        size="compact"
        defaultDate={new Date(2026, 4, 12)}
        today={new Date(2026, 4, 12)}
      />
    </div>
  );
}
