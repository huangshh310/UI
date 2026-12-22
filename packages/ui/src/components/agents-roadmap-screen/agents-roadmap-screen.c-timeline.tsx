"use client";

/**
 * AgentsRoadmapScreen 主体逐日时间轴甘特轨道：展示任务条、逾期标识与阻塞提示。
 */
import { AlertTriangle, CheckCircle2, Clock, Flag, ShieldAlert } from "lucide-react";
import {
  computeRoadmapBarRect,
  formatRoadmapNumber,
  getRoadmapStatusLabel,
  resolveRoadmapInitials,
  resolveTaskStatusForBadge,
  ROADMAP_DAY_WIDTH,
  ROADMAP_LANE_WIDTH,
} from "./agents-roadmap-screen.a-model.js";
import { RoadmapCalendarHeader, RoadmapDayColumnsBg } from "./agents-roadmap-screen.c-grid.js";
import type {
  AgentsRoadmapAgent,
  AgentsRoadmapDay,
  AgentsRoadmapScreenLabels,
  AgentsRoadmapStatus,
  AgentsRoadmapTask,
} from "./agents-roadmap-screen.types.js";
import {
  agentsRoadmapProgressBarVariants,
  agentsRoadmapStatusBadgeVariants,
  agentsRoadmapTaskBarVariants,
  roadmapScrollAreaClass,
} from "./agents-roadmap-screen.variants.js";

export interface RoadmapTimelineProps {
  regionLabel: string;
  days: readonly AgentsRoadmapDay[];
  agentsById: ReadonlyMap<string, AgentsRoadmapAgent>;
  tasks: readonly AgentsRoadmapTask[];
  selectedTaskId: string;
  unblockedIds: readonly string[];
  labels: AgentsRoadmapScreenLabels;
  formatValue?: (value: number) => string;
  onSelectTask: (task: AgentsRoadmapTask) => void;
}

const RoadmapStatusIcon = ({ status }: { status: AgentsRoadmapStatus }) => {
  if (status === "on_track") {
    return <CheckCircle2 className="size-3.5 shrink-0 text-success" aria-hidden="true" />;
  }
  if (status === "delayed") {
    return <AlertTriangle className="size-3.5 shrink-0 text-destructive" aria-hidden="true" />;
  }
  if (status === "awaiting_approval") {
    return <ShieldAlert className="size-3.5 shrink-0 text-warning" aria-hidden="true" />;
  }
  return <Clock className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />;
};

const RoadmapLaneHeader = ({
  agent,
  fallbackId,
  effectiveStatus,
  labels,
}: {
  agent?: AgentsRoadmapAgent;
  fallbackId: string;
  effectiveStatus: AgentsRoadmapStatus;
  labels: AgentsRoadmapScreenLabels;
}) => (
  <div
    style={{ width: ROADMAP_LANE_WIDTH }}
    className="sticky left-0 z-10 flex shrink-0 items-center gap-2.5 border-r border-border bg-card px-3.5 py-2.5"
  >
    <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-secondary font-mono text-[11px] font-semibold text-foreground">
      {resolveRoadmapInitials(agent)}
    </span>
    <div className="min-w-0 flex-1">
      <div className="truncate text-xs font-semibold text-foreground">
        {agent?.name ?? fallbackId}
      </div>
      <div className="mt-0.5 flex items-center gap-1.5">
        <span className={agentsRoadmapStatusBadgeVariants({ status: effectiveStatus })}>
          {getRoadmapStatusLabel(effectiveStatus, labels)}
        </span>
      </div>
    </div>
  </div>
);

const RoadmapTaskBarMeta = ({
  task,
  effectiveStatus,
  labels,
}: {
  task: AgentsRoadmapTask;
  effectiveStatus: AgentsRoadmapStatus;
  labels: AgentsRoadmapScreenLabels;
}) => {
  const progress = Math.min(100, Math.max(0, task.progressPercent ?? 0));
  return (
    <>
      <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
        {task.milestoneLabel && (
          <span className="inline-flex shrink-0 items-center gap-0.5">
            <Flag className="size-2.5 text-info" aria-hidden="true" />
            {task.milestoneLabel}
          </span>
        )}
        {task.dependencyLabel && (
          <span className="truncate">
            {labels.blockedPrefix}
            {task.dependencyLabel}
          </span>
        )}
      </div>
      {task.progressPercent !== undefined && (
        <div className="h-1 w-full overflow-hidden rounded-full bg-muted">
          <div
            style={{ width: `${progress}%` }}
            className={agentsRoadmapProgressBarVariants({ status: effectiveStatus })}
          />
        </div>
      )}
    </>
  );
};

const RoadmapTaskBarButton = ({
  task,
  dayCount,
  selected,
  effectiveStatus,
  labels,
  formatValue,
  onSelect,
}: {
  task: AgentsRoadmapTask;
  dayCount: number;
  selected: boolean;
  effectiveStatus: AgentsRoadmapStatus;
  labels: AgentsRoadmapScreenLabels;
  formatValue?: (value: number) => string;
  onSelect: () => void;
}) => {
  const rect = computeRoadmapBarRect(task, dayCount);
  const showOverdue = Boolean(
    task.overdueDays && task.overdueDays > 0 && effectiveStatus !== "on_track",
  );
  return (
    <button
      type="button"
      aria-pressed={selected}
      data-slot="agents-roadmap-bar"
      style={{ left: rect.left, width: rect.width }}
      onClick={onSelect}
      className={agentsRoadmapTaskBarVariants({ selected, status: effectiveStatus })}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex min-w-0 items-center gap-1.5">
          <RoadmapStatusIcon status={effectiveStatus} />
          <span className="truncate text-xs font-semibold text-foreground">{task.title}</span>
          {showOverdue && task.overdueDays !== undefined && (
            <span className="shrink-0 rounded-full bg-destructive/12 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-destructive">
              {labels.overdueBadge(formatRoadmapNumber(task.overdueDays, formatValue))}
            </span>
          )}
        </div>
        <RoadmapTaskBarMeta task={task} effectiveStatus={effectiveStatus} labels={labels} />
      </div>
    </button>
  );
};

const RoadmapTaskRow = (props: {
  task: AgentsRoadmapTask;
  agent?: AgentsRoadmapAgent;
  days: readonly AgentsRoadmapDay[];
  selected: boolean;
  effectiveStatus: AgentsRoadmapStatus;
  labels: AgentsRoadmapScreenLabels;
  formatValue?: (value: number) => string;
  onSelect: () => void;
}) => (
  <div
    data-slot="agents-roadmap-row"
    data-task-id={props.task.id}
    className="flex min-h-[68px] border-b border-border bg-card"
  >
    <RoadmapLaneHeader
      agent={props.agent}
      fallbackId={props.task.agentId}
      effectiveStatus={props.effectiveStatus}
      labels={props.labels}
    />
    <div
      style={{ width: props.days.length * ROADMAP_DAY_WIDTH }}
      className="relative shrink-0 bg-background"
    >
      <RoadmapDayColumnsBg days={props.days} />
      <RoadmapTaskBarButton
        task={props.task}
        dayCount={props.days.length}
        selected={props.selected}
        effectiveStatus={props.effectiveStatus}
        labels={props.labels}
        formatValue={props.formatValue}
        onSelect={props.onSelect}
      />
    </div>
  </div>
);

export const RoadmapTimeline = (props: RoadmapTimelineProps) => {
  const totalWidth = ROADMAP_LANE_WIDTH + props.days.length * ROADMAP_DAY_WIDTH;
  return (
    <section
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      aria-label={props.regionLabel}
      data-slot="agents-roadmap-timeline"
      className={roadmapScrollAreaClass}
    >
      {props.tasks.length === 0 ? (
        <div className="flex h-full min-h-[240px] items-center justify-center p-6 text-xs text-muted-foreground">
          {props.labels.noMatchingTasksHint}
        </div>
      ) : (
        <div style={{ minWidth: totalWidth }} className="flex flex-col">
          <RoadmapCalendarHeader days={props.days} labels={props.labels} />
          {props.tasks.map((task) => (
            <RoadmapTaskRow
              key={task.id}
              task={task}
              agent={props.agentsById.get(task.agentId)}
              days={props.days}
              selected={task.id === props.selectedTaskId}
              effectiveStatus={resolveTaskStatusForBadge(task, props.unblockedIds)}
              labels={props.labels}
              formatValue={props.formatValue}
              onSelect={() => props.onSelectTask(task)}
            />
          ))}
        </div>
      )}
    </section>
  );
};
