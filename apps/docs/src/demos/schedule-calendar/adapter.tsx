"use client";

import { ScheduleCalendar } from "@matt-ui/motion";
import { useState } from "react";
import { CALENDAR_FEED_RESPONSE, toScheduleData } from "./data";

export default function ScheduleCalendarAdapterDemo() {
  const [selected, setSelected] = useState("Click any event title to inspect.");

  return (
    <div className="mx-auto flex w-full max-w-[54rem] flex-col gap-2">
      <ScheduleCalendar
        currentTime="11:20"
        defaultDate="2026-02-04"
        defaultView="week"
        days={5}
        today="2026-02-04"
        data={CALENDAR_FEED_RESPONSE}
        adapter={toScheduleData}
        formatDate={(iso, view) => `${view.toUpperCase()} · ${iso}`}
        labels={{
          views: { day: "Day", week: "Week", month: "Month", year: "Year" },
          today: "Today",
          weekdaysShort: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
          weekdaysNarrow: ["M", "T", "W", "T", "F", "S", "S"],
          prevStep: {
            day: "Previous day",
            week: "Previous week",
            month: "Previous month",
            year: "Previous year",
          },
          nextStep: {
            day: "Next day",
            week: "Next week",
            month: "Next month",
            year: "Next year",
          },
        }}
        onEventClick={(event) => setSelected(`${event.title} (${event.start} – ${event.end})`)}
      />
      <span className="font-mono text-xs text-muted-foreground">{selected}</span>
    </div>
  );
}
