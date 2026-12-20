"use client";

import { GanttChart } from "@matt-ui/ui";
import { SPRINT_SCHEDULE_RESPONSE, toGanttChartData } from "./data";

const shortFmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });
const monthFmt = new Intl.DateTimeFormat("en-US", { year: "numeric", month: "short" });

export default function GanttChartAdapterDemo() {
  return (
    <div className="w-full max-w-4xl">
      <GanttChart
        heading="Sprint Roadmap"
        data={SPRINT_SCHEDULE_RESPONSE}
        adapter={toGanttChartData}
        today={new Date(2026, 4, 14)}
        formatDate={(date, format) =>
          format === "month" ? monthFmt.format(date) : shortFmt.format(date)
        }
        labels={{
          todayLine: "Today",
          scaleDay: "Day",
          scaleWeek: "Week",
          scaleMonth: "Month",
          taskColumn: "Workstream",
          milestone: "Milestone",
          progress: (value) => `Progress ${value}`,
          closeInspector: "Close inspector",
        }}
      />
    </div>
  );
}
