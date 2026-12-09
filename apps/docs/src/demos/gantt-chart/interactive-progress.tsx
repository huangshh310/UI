"use client";

import { useState } from "react";
import { Button, GanttChart, type GanttTask } from "@matt-ui/ui";

const INITIAL_TASKS: GanttTask[] = [
  {
    id: "p-1",
    title: "柴窑薪材备料",
    start: new Date(2026, 6, 1),
    end: new Date(2026, 6, 10),
    progress: 80,
    tone: "success",
    assignee: "陈松",
  },
  {
    id: "p-2",
    title: "粗陶花器群组塑形",
    start: new Date(2026, 6, 6),
    end: new Date(2026, 6, 19),
    progress: 40,
    tone: "signal",
    assignee: "林砚",
  },
  {
    id: "p-3",
    title: "展墙肌理灰泥批刮",
    start: new Date(2026, 6, 14),
    end: new Date(2026, 6, 26),
    progress: 20,
    tone: "info",
    assignee: "周白",
  },
];

export default function GanttChartInteractiveProgressDemo() {
  const [tasks, setTasks] = useState<GanttTask[]>(INITIAL_TASKS);
  const [selectedId, setSelectedId] = useState<string | null>("p-2");

  const bumpProgress = (delta: number) => {
    if (!selectedId) return;
    setTasks((prev) =>
      prev.map((item) =>
        item.id === selectedId
          ? { ...item, progress: Math.max(0, Math.min(100, (item.progress ?? 0) + delta)) }
          : item,
      ),
    );
  };

  return (
    <div className="flex w-full max-w-4xl flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/75 bg-muted/25 px-3.5 py-2 text-xs">
        <span className="text-muted-foreground">
          点击任意任务条选中后，可实时微调其进度覆盖层：
        </span>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" onClick={() => bumpProgress(-15)}>
            进度 -15%
          </Button>
          <Button size="sm" variant="signal" onClick={() => bumpProgress(15)}>
            进度 +15%
          </Button>
        </div>
      </div>
      <GanttChart
        heading="受控进度联动演示"
        tasks={tasks}
        selectedTaskId={selectedId}
        onTaskClick={(task) => setSelectedId(task.id)}
        today={new Date(2026, 6, 12)}
      />
    </div>
  );
}
