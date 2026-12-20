"use client";

import { ScheduledRuns, type ScheduledRunsMode, type ScheduledTask } from "@matt-ui/motion";
import { useState } from "react";
import { SCHEDULE_DAYS, SCHEDULE_SESSIONS, SCHEDULED_TASKS } from "./data";

export default function ScheduledRunsBasic() {
  const [tasks, setTasks] = useState<readonly ScheduledTask[]>(SCHEDULED_TASKS);
  const [mode, setMode] = useState<ScheduledRunsMode>("auto");
  const [message, setMessage] = useState<string | null>(null);

  return (
    <div className="mx-auto flex w-full max-w-[46rem] flex-col gap-2">
      <ScheduledRuns
        data={tasks}
        days={SCHEDULE_DAYS}
        sessions={SCHEDULE_SESSIONS}
        mode={mode}
        onModeChange={setMode}
        limit={100}
        now={{ day: 0, session: 1 }}
        title="智能体定时调度"
        onPlace={(task, parts) => setMessage(`${task.title} 已排入 ${parts.length} 个时段`)}
        onMove={(part, to) => {
          // 固定片段的时段由数据 at 字段决定，这里同步更新数据
          if (part.pinned) {
            setTasks((prev) => prev.map((t) => (t.id === part.taskId ? { ...t, at: to } : t)));
          }
          setMessage(`${part.title} 已调整至第 ${to.day + 1} 天 · 第 ${to.session + 1} 时段`);
        }}
        onUnschedule={(taskId) => {
          setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, at: undefined } : t)));
          setMessage(`已将任务 ${taskId} 移回待排队列`);
        }}
      />
      <output className="min-h-4 text-xs text-muted-foreground">{message}</output>
    </div>
  );
}
