"use client";

/**
 * AgentInbox 的内部子部件：面包屑头部、分段视图切换、三列看板与列表行。
 */
import { cn } from "@matt-ui/utils";
import { Columns3, List } from "lucide-react";
import { useId } from "react";
import type { ReactNode } from "react";
import type {
  AgentInboxLabels,
  AgentInboxStatus,
  AgentInboxTask,
  AgentInboxView,
} from "./agent-inbox.types.js";
import { AGENT_INBOX_FOCUS_RING, AGENT_INBOX_STATUS_META } from "./agent-inbox.variants.js";
import { AgentInboxCard, PixelSparkle } from "./agent-inbox.card.js";
import type { AgentInboxActions, AgentInboxDecision } from "./use-agent-inbox.js";

const VIEW_ITEMS = [
  { id: "board", icon: Columns3 },
  { id: "list", icon: List },
] as const;

const ViewToggle = ({
  view,
  labels,
  onChange,
}: {
  view: AgentInboxView;
  labels: AgentInboxLabels;
  onChange: (view: AgentInboxView) => void;
}) => (
  <div
    // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 分段切换是 WAI-ARIA group；fieldset 会引入错误的表单联想
    role="group"
    aria-label={labels.viewGroup}
    className="inline-flex items-center rounded-full border border-solid border-border/60 bg-muted/70 p-1 dark:border-white/8"
  >
    {VIEW_ITEMS.map((item) => {
      const Icon = item.icon;
      const active = item.id === view;
      return (
        <button
          key={item.id}
          type="button"
          aria-pressed={active}
          onClick={() => onChange(item.id)}
          className={cn(
            "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border-0 px-2.5 text-[11px] font-medium transition-all duration-(--ui-duration-fast) motion-reduce:transition-none",
            active
              ? "bg-card text-foreground shadow-sm"
              : "bg-transparent text-muted-foreground hover:text-foreground",
            AGENT_INBOX_FOCUS_RING,
          )}
        >
          <Icon aria-hidden="true" className="size-3.5" />
          {labels.view[item.id]}
        </button>
      );
    })}
  </div>
);

export const AgentInboxHeader = ({
  titleId,
  title,
  crumb,
  view,
  labels,
  onViewChange,
}: {
  titleId: string;
  title: ReactNode;
  crumb: ReactNode;
  view: AgentInboxView;
  labels: AgentInboxLabels;
  onViewChange: (view: AgentInboxView) => void;
}) => (
  <header
    data-slot="agent-inbox-header"
    className="flex flex-wrap items-center justify-between gap-2 px-1"
  >
    <h2 id={titleId} className="m-0 flex min-w-0 items-baseline gap-1.5 text-sm tracking-tight">
      <span className="shrink-0 font-normal text-muted-foreground">{crumb}</span>
      <span aria-hidden="true" className="shrink-0 font-normal text-muted-foreground">
        /
      </span>
      <span className="truncate font-medium text-foreground">{title}</span>
    </h2>
    <ViewToggle view={view} labels={labels} onChange={onViewChange} />
  </header>
);

const STATUS_ORDER: AgentInboxStatus[] = ["needs-you", "running", "done"];

interface TaskListProps {
  tasks: AgentInboxTask[];
  expandedIds: string[];
  enteringIds: string[];
  confirming: Record<string, AgentInboxDecision>;
  actions: AgentInboxActions;
  labels: AgentInboxLabels;
}

/** 把以任务 id 为参数的动作绑定到单张卡片；未提供的动作保持 undefined */
const bindTask = (id: string, action: ((id: string) => void) | undefined) =>
  action && (() => action(id));

const TaskCardItem = ({
  task,
  showStatus,
  expandedIds,
  enteringIds,
  confirming,
  actions,
  labels,
}: {
  task: AgentInboxTask;
  showStatus: boolean;
} & Omit<TaskListProps, "tasks">) => (
  <AgentInboxCard
    task={task}
    labels={labels}
    showStatus={showStatus}
    expanded={expandedIds.includes(task.id)}
    entering={enteringIds.includes(task.id)}
    confirming={confirming[task.id]}
    onToggleSteps={() => actions.onToggleSteps(task.id)}
    onApprove={bindTask(task.id, actions.onApprove)}
    onReject={bindTask(task.id, actions.onReject)}
    onRetry={bindTask(task.id, actions.onRetry)}
    onOpen={bindTask(task.id, actions.onOpen)}
  />
);

export const AgentInboxBoard = (props: TaskListProps) => (
  <div data-slot="agent-inbox-board" className="grid grid-cols-1 gap-3 @2xl:grid-cols-3">
    {STATUS_ORDER.map((status) => {
      const columnTasks = props.tasks.filter((task) => task.status === status);
      return (
        <AgentInboxColumn
          key={status}
          status={status}
          label={props.labels.status[status]}
          count={columnTasks.length}
        >
          {columnTasks.length === 0 ? (
            <p className="m-0 rounded-xl border border-dashed border-border/70 px-3 py-4 text-center text-[11px] text-muted-foreground dark:border-white/10">
              {props.labels.columnEmpty}
            </p>
          ) : (
            columnTasks.map((task) => (
              <TaskCardItem key={task.id} task={task} showStatus={false} {...props} />
            ))
          )}
        </AgentInboxColumn>
      );
    })}
  </div>
);

export const AgentInboxList = (props: TaskListProps) => (
  <div data-slot="agent-inbox-list" className="flex flex-col gap-2">
    {props.tasks.map((task) => (
      <TaskCardItem key={task.id} task={task} showStatus {...props} />
    ))}
  </div>
);

export const AgentInboxColumn = ({
  status,
  label,
  count,
  children,
}: {
  status: AgentInboxStatus;
  label: string;
  count: number;
  children: ReactNode;
}) => {
  const labelId = useId();
  const meta = AGENT_INBOX_STATUS_META[status];
  return (
    <article
      aria-labelledby={labelId}
      data-slot="agent-inbox-column"
      data-status={status}
      className="flex min-w-0 flex-col gap-2.5 rounded-xl bg-muted/45 p-2.5 dark:bg-white/[0.04]"
    >
      <header className="relative flex items-center justify-between px-1.5 pt-0.5">
        <PixelSparkle size={11} className={meta.sparkle} />
        <span
          id={labelId}
          className="absolute left-1/2 -translate-x-1/2 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground"
        >
          {label}
        </span>
        <span className="rounded-full bg-card px-1.5 py-0.5 font-mono text-[10px] font-medium leading-none text-muted-foreground shadow-sm tabular-nums dark:bg-white/8 dark:shadow-none">
          {count}
        </span>
      </header>
      <div className="flex flex-col gap-3">{children}</div>
    </article>
  );
};
