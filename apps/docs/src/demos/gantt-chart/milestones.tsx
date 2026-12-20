"use client";

import { GanttChart } from "@matt-ui/ui";
import { GANTT_MILESTONE_TASKS } from "./data";

export default function GanttChartMilestonesDemo() {
  return (
    <div className="w-full max-w-4xl">
      <GanttChart
        heading="关键节点与发布里程碑"
        data={{ tasks: GANTT_MILESTONE_TASKS }}
        defaultScale="day"
        today={new Date(2026, 5, 15)}
      />
    </div>
  );
}
