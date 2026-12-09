"use client";

import { GanttChart, type GanttTask } from "@matt-ui/ui";

const MILESTONE_TASKS: GanttTask[] = [
  {
    id: "m-1",
    title: "概念手稿与泥样定型",
    start: new Date(2026, 5, 2),
    end: new Date(2026, 5, 11),
    progress: 100,
    tone: "success",
    assignee: "林砚",
  },
  {
    id: "m-2",
    title: "首窑开窑评审",
    start: new Date(2026, 5, 12),
    end: new Date(2026, 5, 12),
    milestone: true,
    tone: "signal",
    assignee: "沈陶",
    note: "决定正式量产釉料编号。",
  },
  {
    id: "m-3",
    title: "联名画册印前打样",
    start: new Date(2026, 5, 11),
    end: new Date(2026, 5, 22),
    progress: 45,
    tone: "info",
    assignee: "许青",
  },
  {
    id: "m-4",
    title: "线上发售与展陈同步上线",
    start: new Date(2026, 5, 26),
    end: new Date(2026, 5, 26),
    milestone: true,
    tone: "warning",
    assignee: "周白",
  },
];

export default function GanttChartMilestonesDemo() {
  return (
    <div className="w-full max-w-4xl">
      <GanttChart
        heading="关键节点与发布里程碑"
        tasks={MILESTONE_TASKS}
        defaultScale="day"
        today={new Date(2026, 5, 15)}
      />
    </div>
  );
}
