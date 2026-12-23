"use client";

/**
 * AgentTasksScreen 按项目分组的沉静任务清单与简洁 SVG 环形进度组件。
 */
import { ChevronRight, Paperclip } from "lucide-react";
import {
  clampTaskProgress,
  formatTasksNumber,
  getTaskProgressCssVar,
  getTaskStatusLabel,
  type TasksGroupedBucket,
} from "./agent-tasks-screen.a-model.js";
import type {
  AgentTaskItem,
  AgentTasksScreenLabels,
  AgentTaskStatus,
} from "./agent-tasks-screen.types.js";
import {
  agentTasksRowVariants,
  agentTasksStatusBadgeVariants,
  tasksScrollAreaClass,
} from "./agent-tasks-screen.variants.js";

export interface TasksListPaneProps {
  regionLabel: string;
  groups: readonly TasksGroupedBucket[];
  selectedTaskId: string | null;
  labels: AgentTasksScreenLabels;
  formatValue?: (value: number) => string;
  onSelectTask: (task: AgentTaskItem) => void;
}

const RING_RADIUS = 9;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export const TasksProgressRing = ({
  percent,
  status,
  ariaLabel,
}: {
  percent: number;
  status: AgentTaskStatus;
  ariaLabel: string;
}) => {
  const clamped = clampTaskProgress(percent);
  const dashOffset = RING_CIRCUMFERENCE * (1 - clamped / 100);
  return (
    <span
      title={ariaLabel}
      data-slot="agent-tasks-progress-ring"
      data-percent={String(clamped)}
      className="relative inline-flex size-6 shrink-0 items-center justify-center"
    >
      <svg viewBox="0 0 24 24" className="size-6 -rotate-90" aria-hidden="true">
        <circle
          cx={12}
          cy={12}
          r={RING_RADIUS}
          fill="none"
          stroke="var(--ui-muted)"
          strokeWidth={2.5}
        />
        <circle
          cx={12}
          cy={12}
          r={RING_RADIUS}
          fill="none"
          stroke={getTaskProgressCssVar(status)}
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeDasharray={RING_CIRCUMFERENCE}
          strokeDashoffset={dashOffset}
        />
      </svg>
      <span className="sr-only">{ariaLabel}</span>
    </span>
  );
};

const TasksRowMeta = ({
  task,
  percentText,
  labels,
  formatValue,
}: {
  task: AgentTaskItem;
  percentText: string;
  labels: AgentTasksScreenLabels;
  formatValue?: (value: number) => string;
}) => (
  <span className="flex shrink-0 items-center gap-2.5">
    {task.artifacts.length > 0 && (
      <span className="hidden items-center gap-1 rounded-[5px] bg-secondary/70 px-1.5 py-0.5 text-[10.5px] font-medium text-muted-foreground tabular-nums @[640px]:inline-flex">
        <Paperclip className="size-3" aria-hidden="true" />
        {labels.artifactsCountTag(formatTasksNumber(task.artifacts.length, formatValue))}
      </span>
    )}
    <span className="hidden font-mono text-[11px] text-muted-foreground tabular-nums @[460px]:inline">
      {percentText}%
    </span>
    <span className={agentTasksStatusBadgeVariants({ status: task.status })}>
      {getTaskStatusLabel(task.status, labels)}
    </span>
    <span className="hidden font-mono text-[11px] text-muted-foreground tabular-nums @[540px]:inline">
      {task.updatedAtLabel}
    </span>
    <ChevronRight className="size-3.5 text-muted-foreground" aria-hidden="true" />
  </span>
);

const TasksRowItem = ({
  task,
  selected,
  labels,
  formatValue,
  onSelect,
}: {
  task: AgentTaskItem;
  selected: boolean;
  labels: AgentTasksScreenLabels;
  formatValue?: (value: number) => string;
  onSelect: () => void;
}) => {
  const percentText = formatTasksNumber(clampTaskProgress(task.progressPercent), formatValue);
  return (
    <button
      type="button"
      data-slot="agent-tasks-row"
      data-task-id={task.id}
      aria-pressed={selected}
      onClick={onSelect}
      className={agentTasksRowVariants({ selected })}
    >
      <span className="flex min-w-0 items-center gap-2.5">
        <TasksProgressRing
          percent={task.progressPercent}
          status={task.status}
          ariaLabel={labels.progressAriaLabel(percentText)}
        />
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="truncate text-[13px] font-medium text-foreground">{task.title}</span>
          <span className="truncate text-xs text-muted-foreground">{task.statusSummary}</span>
        </span>
      </span>
      <TasksRowMeta
        task={task}
        percentText={percentText}
        labels={labels}
        formatValue={formatValue}
      />
    </button>
  );
};

const TasksProjectGroupSection = ({
  bucket,
  selectedTaskId,
  labels,
  formatValue,
  onSelectTask,
}: {
  bucket: TasksGroupedBucket;
  selectedTaskId: string | null;
  labels: AgentTasksScreenLabels;
  formatValue?: (value: number) => string;
  onSelectTask: (task: AgentTaskItem) => void;
}) => (
  <div
    data-slot="agent-tasks-project-group"
    data-project-id={bucket.project.id}
    className="flex flex-col"
  >
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-secondary/35 px-4 py-1.5">
      <div className="flex min-w-0 items-center gap-2">
        <h2 className="m-0 truncate text-[11.5px] font-semibold text-foreground">
          {bucket.project.name}
        </h2>
        {bucket.project.description && (
          <p className="m-0 hidden truncate text-[11px] text-muted-foreground @[560px]:block">
            · {bucket.project.description}
          </p>
        )}
      </div>
      <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
        {labels.groupTaskCount(formatTasksNumber(bucket.tasks.length, formatValue))}
      </span>
    </div>
    <div className="flex flex-col">
      {bucket.tasks.map((task) => (
        <TasksRowItem
          key={task.id}
          task={task}
          selected={selectedTaskId === task.id}
          labels={labels}
          formatValue={formatValue}
          onSelect={() => onSelectTask(task)}
        />
      ))}
    </div>
  </div>
);

export const TasksListPane = (props: TasksListPaneProps) => (
  <section
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    aria-label={props.regionLabel}
    data-slot="agent-tasks-list"
    className={tasksScrollAreaClass}
  >
    {props.groups.length === 0 ? (
      <div className="flex min-h-[240px] items-center justify-center p-6 text-xs text-muted-foreground">
        {props.labels.noMatchingTasksHint}
      </div>
    ) : (
      <div className="flex w-full flex-col">
        {props.groups.map((bucket) => (
          <TasksProjectGroupSection
            key={bucket.project.id}
            bucket={bucket}
            selectedTaskId={props.selectedTaskId}
            labels={props.labels}
            formatValue={props.formatValue}
            onSelectTask={props.onSelectTask}
          />
        ))}
      </div>
    )}
  </section>
);
