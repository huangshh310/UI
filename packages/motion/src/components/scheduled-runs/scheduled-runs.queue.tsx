"use client";

import { cn } from "@matt-ui/utils";
import type { ScheduledRunsLabels, ScheduledTask } from "./scheduled-runs.types.js";
import { srTaskCard } from "./scheduled-runs.variants.js";

interface PendingQueueProps {
  tasks: readonly ScheduledTask[];
  labels: ScheduledRunsLabels;
  activeAgent: string | null;
  selectedTaskId: string | null;
  onSelect: (task: ScheduledTask) => void;
}

function PendingTaskButton({
  task,
  dim,
  selected,
  agentFallback,
  onSelect,
}: {
  task: ScheduledTask;
  agentFallback: string;
  dim: boolean;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={cn(srTaskCard, dim && "opacity-35", selected && "ring-2 ring-trail-strong")}
    >
      <span className="flex items-center justify-between gap-1.5">
        <span className="truncate font-semibold text-card-foreground">{task.title}</span>
        <span className="shrink-0 rounded bg-muted px-1 py-0.5 text-[10px] font-medium text-muted-foreground tabular-nums">
          {task.usage}%
        </span>
      </span>
      <span className="truncate text-[11px] text-muted-foreground">
        {task.agent ?? agentFallback}
        {task.detail ? ` · ${task.detail}` : ""}
      </span>
    </button>
  );
}

export function PendingQueuePanel({
  tasks,
  labels,
  activeAgent,
  selectedTaskId,
  onSelect,
}: PendingQueueProps) {
  return (
    <div
      data-slot="scheduled-runs-queue"
      className="flex flex-col gap-2 rounded-xl bg-muted/45 p-2.5 ring-1 ring-border/70"
    >
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-muted-foreground">{labels.pendingQueue}</span>
        <span className="rounded-full bg-card px-1.5 py-0.5 text-[10.5px] font-semibold text-card-foreground ring-1 ring-border tabular-nums">
          {tasks.length}
        </span>
      </div>
      {tasks.length === 0 ? (
        <p className="m-0 py-6 text-center text-xs text-muted-foreground">{labels.allScheduled}</p>
      ) : (
        <div className="flex flex-col gap-1.5">
          {tasks.map((task) => (
            <PendingTaskButton
              key={task.id}
              dim={activeAgent !== null && task.agent !== activeAgent}
              onSelect={() => onSelect(task)}
              selected={selectedTaskId === task.id}
              task={task}
              agentFallback={labels.agentFallback}
            />
          ))}
        </div>
      )}
    </div>
  );
}
