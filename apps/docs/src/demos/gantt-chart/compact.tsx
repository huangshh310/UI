"use client";

import { GanttChart } from "@matt-ui/ui";
import { GANTT_COMPACT_TASKS } from "./data";

export default function GanttChartCompactDemo() {
  return (
    <div className="w-full max-w-4xl">
      <GanttChart
        heading="季度排期紧凑视图"
        data={{ tasks: GANTT_COMPACT_TASKS }}
        defaultScale="month"
        size="compact"
        today={new Date(2026, 7, 20)}
      />
    </div>
  );
}
