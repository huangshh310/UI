"use client";

import { GanttChart, type GanttTask } from "@matt-ui/ui";

const COMPACT_TASKS: GanttTask[] = [
  {
    id: "gc-1",
    title: "泥料陈腐",
    start: new Date(2026, 7, 1),
    end: new Date(2026, 7, 12),
    progress: 100,
    tone: "success",
  },
  {
    id: "gc-2",
    title: "釉面试片",
    start: new Date(2026, 7, 8),
    end: new Date(2026, 7, 24),
    progress: 60,
    tone: "signal",
  },
  {
    id: "gc-3",
    title: "包装定制",
    start: new Date(2026, 7, 18),
    end: new Date(2026, 8, 5),
    progress: 30,
    tone: "warning",
  },
  {
    id: "gc-4",
    title: "终验发运",
    start: new Date(2026, 8, 10),
    end: new Date(2026, 8, 10),
    milestone: true,
    tone: "destructive",
  },
];

export default function GanttChartCompactDemo() {
  return (
    <div className="w-full max-w-4xl">
      <GanttChart
        heading="季度排期紧凑视图"
        tasks={COMPACT_TASKS}
        defaultScale="month"
        size="compact"
        today={new Date(2026, 7, 20)}
      />
    </div>
  );
}
