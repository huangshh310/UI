"use client";

import { Button, GanttChart, type GanttTask } from "@matt-ui/ui";
import { useState } from "react";
import { GANTT_INTERACTIVE_TASKS } from "./data";

export default function GanttChartInteractiveProgressDemo() {
  const [tasks, setTasks] = useState<GanttTask[]>(GANTT_INTERACTIVE_TASKS);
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
        data={{ tasks }}
        selectedTaskId={selectedId}
        onSelectedTaskChange={setSelectedId}
        today={new Date(2026, 6, 12)}
      />
    </div>
  );
}
