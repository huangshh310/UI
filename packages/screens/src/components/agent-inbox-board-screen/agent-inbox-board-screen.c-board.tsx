"use client";

/**
 * AgentInboxBoardScreen 固定三列任务看板与任务卡片。
 */
import { Bot, Clock, ShieldAlert } from "lucide-react";
import {
  AGENT_INBOX_COLUMNS,
  formatInboxNumber,
  getInboxColumnLabel,
  getInboxRiskLabel,
  type InboxTaskOverride,
} from "./agent-inbox-board-screen.a-model.js";
import type {
  AgentInboxBoardLabels,
  AgentInboxColumnKey,
  AgentInboxBoardTask,
} from "./agent-inbox-board-screen.types.js";
import {
  agentInboxColumnDotVariants,
  agentInboxRiskBadgeVariants,
  agentInboxScrollAreaClass,
  agentInboxTaskCardVariants,
} from "./agent-inbox-board-screen.variants.js";

const InboxTaskActionBadge = ({
  actionState,
  labels,
}: {
  actionState?: "approved" | "retried";
  labels: AgentInboxBoardLabels;
}) => {
  if (actionState === "approved") {
    return (
      <span className="rounded-[5px] bg-success/12 px-1.5 py-0.5 text-[10.5px] font-medium leading-none text-success">
        {labels.approvedBadge}
      </span>
    );
  }
  if (actionState === "retried") {
    return (
      <span className="rounded-[5px] bg-info/12 px-1.5 py-0.5 text-[10.5px] font-medium leading-none text-info">
        {labels.retriedBadge}
      </span>
    );
  }
  return null;
};

const InboxTaskProgressBar = ({ percent }: { percent?: number }) => {
  if (percent === undefined) return null;
  const clamped = Math.min(100, Math.max(0, Math.round(percent)));
  return (
    <div className="h-1 w-full overflow-hidden rounded-full bg-secondary">
      <div className="h-full rounded-full bg-signal" style={{ width: `${clamped}%` }} />
    </div>
  );
};

interface InboxTaskCardProps {
  task: AgentInboxBoardTask;
  selected: boolean;
  actionState?: "approved" | "retried";
  labels: AgentInboxBoardLabels;
  formatValue?: (value: number) => string;
  onSelect: (taskId: string) => void;
}

const InboxTaskCardMeta = ({
  task,
  labels,
  formatValue,
}: Pick<InboxTaskCardProps, "task" | "labels" | "formatValue">) => (
  <div className="flex w-full items-center justify-between gap-2 border-t border-border/50 pt-2 text-[11px] text-muted-foreground">
    <span className="inline-flex min-w-0 items-center gap-1 truncate">
      <Bot className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />
      <span className="truncate">{task.agentName}</span>
    </span>
    <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[10.5px] tabular-nums">
      <Clock className="size-3" aria-hidden="true" />
      {task.durationMs !== undefined
        ? labels.durationLabel(formatInboxNumber(task.durationMs, formatValue))
        : task.updatedAt}
    </span>
  </div>
);

const InboxTaskCard = (props: InboxTaskCardProps) => (
  <button
    type="button"
    aria-pressed={props.selected}
    data-slot="agent-inbox-task-card"
    data-task-id={props.task.id}
    data-column={props.task.column}
    onClick={() => props.onSelect(props.task.id)}
    className={agentInboxTaskCardVariants({ selected: props.selected })}
  >
    <div className="flex w-full items-center justify-between gap-2">
      <span className="truncate font-mono text-[10.5px] text-muted-foreground tabular-nums">
        {props.task.code ?? props.task.id}
      </span>
      <div className="flex shrink-0 items-center gap-1">
        <InboxTaskActionBadge actionState={props.actionState} labels={props.labels} />
        <span className={agentInboxRiskBadgeVariants({ risk: props.task.riskLevel })}>
          {props.task.riskLevel === "high" && (
            <ShieldAlert className="size-2.5" aria-hidden="true" />
          )}
          {getInboxRiskLabel(props.task.riskLevel, props.labels)}
        </span>
      </div>
    </div>
    <span className="text-[12.5px] font-medium leading-snug text-foreground">
      {props.task.title}
    </span>
    <p className="m-0 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
      {props.task.summary}
    </p>
    {props.task.column === "running" && (
      <InboxTaskProgressBar percent={props.task.progressPercent} />
    )}
    <InboxTaskCardMeta task={props.task} labels={props.labels} formatValue={props.formatValue} />
  </button>
);

interface InboxColumnLaneProps {
  column: AgentInboxColumnKey;
  tasks: readonly AgentInboxBoardTask[];
  selectedTaskId: string | null;
  overrides: Readonly<Record<string, InboxTaskOverride>>;
  labels: AgentInboxBoardLabels;
  formatValue?: (value: number) => string;
  onSelectTask: (taskId: string) => void;
}

const InboxColumnLane = (props: InboxColumnLaneProps) => (
  <div
    data-slot="agent-inbox-column"
    data-column={props.column}
    className="flex min-w-0 flex-col rounded-xl bg-secondary/45 p-2"
  >
    <div className="flex items-center justify-between gap-2 px-1.5 pt-0.5 pb-2">
      <div className="flex min-w-0 items-center gap-2">
        <span
          className={agentInboxColumnDotVariants({ column: props.column })}
          aria-hidden="true"
        />
        <h2 className="m-0 truncate text-[11px] font-semibold tracking-[0.04em] text-foreground uppercase">
          {getInboxColumnLabel(props.column, props.labels)}
        </h2>
      </div>
      <span className="rounded-[5px] bg-secondary/80 px-1.5 py-0.5 font-mono text-[10.5px] font-medium text-muted-foreground tabular-nums">
        {formatInboxNumber(props.tasks.length, props.formatValue)}
      </span>
    </div>
    <div className="flex flex-1 flex-col gap-2 p-0.5">
      {props.tasks.length === 0 ? (
        <p className="m-0 rounded-lg border border-dashed border-border/70 px-3 py-6 text-center text-xs text-muted-foreground">
          {props.labels.emptyColumnHint}
        </p>
      ) : (
        props.tasks.map((task) => (
          <InboxTaskCard
            key={task.id}
            task={task}
            selected={props.selectedTaskId === task.id}
            actionState={
              Object.hasOwn(props.overrides, task.id)
                ? props.overrides[task.id]?.actionState
                : undefined
            }
            labels={props.labels}
            formatValue={props.formatValue}
            onSelect={props.onSelectTask}
          />
        ))
      )}
    </div>
  </div>
);

export interface InboxColumnsBoardProps {
  regionLabel: string;
  tasks: readonly AgentInboxBoardTask[];
  selectedTaskId: string | null;
  overrides: Readonly<Record<string, InboxTaskOverride>>;
  labels: AgentInboxBoardLabels;
  formatValue?: (value: number) => string;
  onSelectTask: (taskId: string) => void;
}

export const InboxColumnsBoard = (props: InboxColumnsBoardProps) => (
  <section
    aria-label={props.regionLabel}
    data-slot="agent-inbox-board"
    className="flex min-h-0 flex-1 flex-col bg-card"
  >
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={`${agentInboxScrollAreaClass} grid grid-cols-1 items-start gap-3 p-4 @[780px]:grid-cols-3`}
    >
      {AGENT_INBOX_COLUMNS.map((column) => (
        <InboxColumnLane
          key={column}
          column={column}
          tasks={props.tasks.filter((task) => task.column === column)}
          selectedTaskId={props.selectedTaskId}
          overrides={props.overrides}
          labels={props.labels}
          formatValue={props.formatValue}
          onSelectTask={props.onSelectTask}
        />
      ))}
    </div>
  </section>
);
