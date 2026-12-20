"use client";

import { EventCalendar } from "@matt-ui/ui";
import { WEEK_EVENTS } from "./data";

export default function EventCalendarWeekDemo() {
  return (
    <div className="w-full max-w-4xl">
      <EventCalendar
        aria-label="周视图排期日历"
        data={WEEK_EVENTS}
        defaultView="week"
        defaultDate={new Date(2026, 4, 12)}
        today={new Date(2026, 4, 12)}
      />
    </div>
  );
}
