"use client";

import { cn } from "@matt-ui/utils";
import { Check, Pause, Play } from "lucide-react";
import type { RunningNowLabels, RunningTask } from "./running-now.types.js";
import { rnIconAction, rnNeedsBadge, rnOpenBtn, rnRow, rnRowMain } from "./running-now.variants.js";

export type ResolvedLabels = Required<RunningNowLabels>;

const DEFAULT_LABELS: ResolvedLabels = {
  heading: "后台任务",
  running: "运行中",
  needsYou: "待处理",
  paused: "已暂停",
  done: "已完成",
  idle: "无运行任务",
  open: "打开",
  openAll: "查看全部任务",
  pauseAction: "暂停",
  resumeAction: "继续",
};

export function resolveLabels(labels?: RunningNowLabels): ResolvedLabels {
  return labels ? { ...DEFAULT_LABELS, ...labels } : DEFAULT_LABELS;
}

function resolveRingColor(task: RunningTask, ratio: number): string {
  if (task.state === "done") return "var(--ui-trail-strong)";
  if (task.state === "paused") return "var(--ui-muted-foreground)";
  if (task.state === "needs-you") return "var(--ui-context-tools)";
  if (ratio < 0.35) return "var(--ui-conflict)";
  if (ratio < 0.7) return "var(--ui-context-tools)";
  return "var(--ui-context-tool)";
}

export function TaskProgressRing({ task }: { task: RunningTask }) {
  const safeTotal = Math.max(1, task.total);
  const ratio = Math.max(0, Math.min(1, task.done / safeTotal));
  const color = resolveRingColor(task, ratio);

  if (task.state === "done") {
    return (
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" className="shrink-0">
        <circle cx="8" cy="8" r="6.5" fill={color} />
        <circle cx="8" cy="8" r="4.25" fill="none" stroke="var(--ui-card)" strokeWidth="1.25" />
      </svg>
    );
  }

  const radius = 3.25;
  const circumference = 2 * Math.PI * radius;
  const dash = ratio * circumference;

  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" className="shrink-0">
      <circle cx="8" cy="8" r="6.5" fill="none" stroke={color} strokeWidth="1.35" opacity="0.9" />
      {ratio > 0 && (
        <circle
          cx="8"
          cy="8"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={radius * 2}
          strokeDasharray={`${dash} ${circumference}`}
          transform="rotate(-90 8 8)"
          className="transition-[stroke-dasharray,stroke] duration-200 motion-reduce:transition-none"
        />
      )}
    </svg>
  );
}

interface TaskTrailingProps {
  task: RunningTask;
  labels: ResolvedLabels;
  onPause?: (id: string) => void;
  onResume?: (id: string) => void;
  onOpen?: (id: string) => void;
}

function StepCounter({ done, total }: { done: number; total: number }) {
  return (
    <span className="shrink-0 text-[11.5px] text-muted-foreground tabular-nums">
      {done}/{total}
    </span>
  );
}

function ToggleTrailing({ task, labels, onPause, onResume }: TaskTrailingProps) {
  const isPaused = task.state === "paused";
  const handler = isPaused ? onResume : onPause;
  const actionText = isPaused ? labels.resumeAction : labels.pauseAction;
  return (
    <div className="flex shrink-0 items-center gap-1.5">
      <StepCounter done={task.done} total={task.total} />
      {handler && (
        <button
          type="button"
          aria-label={`${actionText} ${task.title}`}
          onClick={() => handler(task.id)}
          className={rnIconAction}
        >
          {isPaused ? <Play size={12} /> : <Pause size={12} />}
        </button>
      )}
    </div>
  );
}

function TaskTrailing(props: TaskTrailingProps) {
  const { task, labels, onOpen } = props;
  if (task.state === "needs-you") {
    return (
      <div className="flex shrink-0 items-center gap-1.5">
        <span className={rnNeedsBadge}>{labels.needsYou}</span>
        {onOpen && (
          <button type="button" onClick={() => onOpen(task.id)} className={rnOpenBtn}>
            {labels.open}
            <span className="sr-only"> {task.title}</span>
          </button>
        )}
      </div>
    );
  }
  if (task.state === "done") {
    return (
      <div className="flex shrink-0 items-center gap-1.5">
        <StepCounter done={task.done} total={task.total} />
        <span
          aria-hidden="true"
          className="inline-flex h-6 w-6 items-center justify-center text-trail-strong"
        >
          <Check size={13} strokeWidth={2.2} />
        </span>
      </div>
    );
  }
  return <ToggleTrailing {...props} />;
}

interface TaskRowProps extends TaskTrailingProps {
  onSelect: (id: string) => void;
}

export function TaskRow({ task, labels, onPause, onResume, onOpen, onSelect }: TaskRowProps) {
  const subtitle =
    task.state === "done"
      ? labels.done
      : task.state === "paused"
        ? `${labels.paused} · ${task.step}`
        : task.step;

  return (
    <li data-task-id={task.id} data-state={task.state} className={rnRow}>
      <button
        type="button"
        data-rn-row="true"
        onClick={() => onSelect(task.id)}
        className={rnRowMain}
      >
        <TaskProgressRing task={task} />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span
            dir="auto"
            title={task.title}
            className={cn(
              "truncate text-[13px] leading-4 font-medium",
              task.state === "done" ? "text-muted-foreground" : "text-card-foreground",
            )}
          >
            {task.title}
          </span>
          <span
            dir="auto"
            title={subtitle}
            className="truncate text-[11.5px] leading-4 text-muted-foreground"
          >
            {subtitle}
          </span>
        </span>
      </button>
      <TaskTrailing
        task={task}
        labels={labels}
        onPause={onPause}
        onResume={onResume}
        onOpen={onOpen}
      />
    </li>
  );
}
