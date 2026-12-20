"use client";

import { GanttChart } from "@matt-ui/ui";
import { GANTT_BASIC_GROUPS, GANTT_BASIC_TASKS } from "./data";

export default function GanttChartBasicDemo() {
  return (
    <div className="w-full max-w-5xl">
      <GanttChart
        heading="秋展器物筹备时间轴"
        data={{ groups: GANTT_BASIC_GROUPS, tasks: GANTT_BASIC_TASKS }}
        today={new Date(2026, 4, 14)}
      />
    </div>
  );
}
