"use client";

import { ScheduleCalendar } from "@matt-ui/motion";
import { DEMO_SCHEDULE_EVENTS } from "./data";

export default function ScheduleCalendarBasicDemo() {
  return (
    <div className="w-full max-w-[54rem]">
      <ScheduleCalendar
        currentTime="11:20"
        defaultDate="2026-02-04"
        defaultView="week"
        events={DEMO_SCHEDULE_EVENTS}
        surface="clean"
        today="2026-02-04"
      />
    </div>
  );
}
