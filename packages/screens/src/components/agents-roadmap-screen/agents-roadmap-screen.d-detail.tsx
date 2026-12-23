"use client";

/**
 * AgentsRoadmapScreen 选中任务条后展开的右侧纯白细线详情停靠区与解除阻塞操作面板。
 */
import { AlertTriangle, CheckCircle2, Flag, Link2, Unlock, X } from "lucide-react";
import { useId } from "react";
import {
  canUnblockRoadmapTask,
  formatRoadmapNumber,
  formatRoadmapWindow,
  getRoadmapStatusLabel,
  resolveRoadmapInitials,
  resolveTaskStatusForBadge,
  resolveUnblockButtonText,
} from "./agents-roadmap-screen.a-model.js";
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
  roadmapPrimaryButtonClass,
  roadmapScrollAreaClass,
  roadmapSecondaryButtonClass,
} from "./agents-roadmap-screen.variants.js";

export interface RoadmapDetailPanelProps {
  regionLabel: string;
  task: AgentsRoadmapTask;
  agent?: AgentsRoadmapAgent;
  days: readonly AgentsRoadmapDay[];
  isUnblocked: boolean;
  labels: AgentsRoadmapScreenLabels;
  formatValue?: (value: number) => string;
  onUnblock: (task: AgentsRoadmapTask) => void;
  onClose: () => void;
}

const RoadmapDetailHeader = ({
  headingId,
  task,
  effectiveStatus,
  isUnblocked,
  labels,
  formatValue,
  onClose,
}: {
  headingId: string;
  task: AgentsRoadmapTask;
  effectiveStatus: AgentsRoadmapStatus;
  isUnblocked: boolean;
  labels: AgentsRoadmapScreenLabels;
  formatValue?: (value: number) => string;
  onClose: () => void;
}) => (
  <div className="flex shrink-0 items-start justify-between gap-2 border-b border-border/60 px-4 py-3">
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className={agentsRoadmapStatusBadgeVariants({ status: effectiveStatus })}>
          {getRoadmapStatusLabel(effectiveStatus, labels)}
        </span>
        {task.overdueDays && task.overdueDays > 0 && !isUnblocked && (
          <span className="rounded-[5px] bg-destructive/12 px-1.5 py-0.5 font-mono text-[10.5px] font-medium text-destructive tabular-nums">
            {labels.overdueBadge(formatRoadmapNumber(task.overdueDays, formatValue))}
          </span>
        )}
        {isUnblocked && (
          <span className="rounded-[5px] bg-success/12 px-1.5 py-0.5 text-[10.5px] font-medium text-success">
            {labels.unblockedDoneTag}
          </span>
        )}
      </div>
      <h2 id={headingId} className="m-0 mt-1.5 text-sm font-semibold text-foreground">
        {task.title}
      </h2>
    </div>
    <button
      type="button"
      aria-label={labels.closeDetailLabel}
      onClick={onClose}
      className={roadmapSecondaryButtonClass}
    >
      <X className="size-3.5" aria-hidden="true" />
    </button>
  </div>
);

const RoadmapDetailMetaGrid = ({
  task,
  agent,
  days,
  labels,
  formatValue,
}: {
  task: AgentsRoadmapTask;
  agent?: AgentsRoadmapAgent;
  days: readonly AgentsRoadmapDay[];
  labels: AgentsRoadmapScreenLabels;
  formatValue?: (value: number) => string;
}) => (
  <dl className="m-0 grid grid-cols-1 gap-2">
    <div className="rounded-lg bg-secondary/45 px-3 py-2.5">
      <dt className="text-[10.5px] text-muted-foreground">{labels.ownerHeading}</dt>
      <dd className="m-0 mt-1 flex items-center gap-2 text-xs font-medium text-foreground">
        <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-[5px] bg-card font-mono text-[10px] font-semibold text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]">
          {resolveRoadmapInitials(agent)}
        </span>
        <span>{agent?.name ?? task.agentId}</span>
        {agent?.role && (
          <span className="rounded-[5px] bg-secondary/80 px-1.5 py-0.5 text-[10.5px] text-muted-foreground">
            {agent.role}
          </span>
        )}
      </dd>
    </div>
    <div className="rounded-lg bg-secondary/45 px-3 py-2.5">
      <dt className="text-[10.5px] text-muted-foreground">{labels.windowHeading}</dt>
      <dd className="m-0 mt-1 font-mono text-xs font-medium text-foreground tabular-nums">
        {formatRoadmapWindow(task, days, labels, formatValue)}
      </dd>
    </div>
    {task.milestoneLabel && (
      <div className="rounded-lg bg-secondary/45 px-3 py-2.5">
        <dt className="text-[10.5px] text-muted-foreground">{labels.milestoneHeading}</dt>
        <dd className="m-0 mt-1 flex items-center gap-1.5 font-mono text-xs font-medium text-foreground tabular-nums">
          <Flag className="size-3.5 text-info" aria-hidden="true" />
          <span>{task.milestoneLabel}</span>
        </dd>
      </div>
    )}
  </dl>
);

const RoadmapProgressCard = ({
  progressPercent,
  effectiveStatus,
  labels,
}: {
  progressPercent?: number;
  effectiveStatus: AgentsRoadmapStatus;
  labels: AgentsRoadmapScreenLabels;
}) => {
  if (progressPercent === undefined) return null;
  const progress = Math.min(100, Math.max(0, progressPercent));
  return (
    <div className="rounded-lg bg-card p-3 shadow-[0_0_0_0.5px_var(--ui-border)]">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-foreground">{labels.progressHeading}</span>
        <span className="font-mono font-semibold text-foreground tabular-nums">{progress}%</span>
      </div>
      <progress
        value={progress}
        max={100}
        aria-label={labels.progressHeading}
        className="sr-only"
      />
      <div
        aria-hidden="true"
        className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-secondary"
      >
        <div
          style={{ width: `${progress}%` }}
          className={agentsRoadmapProgressBarVariants({ status: effectiveStatus })}
        />
      </div>
    </div>
  );
};

const RoadmapDetailExtras = ({
  task,
  effectiveStatus,
  labels,
}: {
  task: AgentsRoadmapTask;
  effectiveStatus: AgentsRoadmapStatus;
  labels: AgentsRoadmapScreenLabels;
}) => (
  <>
    {task.dependencyLabel && (
      <div className="rounded-lg bg-warning/12 p-3 text-xs text-foreground">
        <div className="flex items-center gap-1.5 font-semibold text-warning">
          {effectiveStatus === "delayed" ? (
            <AlertTriangle className="size-3.5" aria-hidden="true" />
          ) : (
            <Link2 className="size-3.5" aria-hidden="true" />
          )}
          <span>{labels.dependencyHeading}</span>
        </div>
        <p className="mt-1 mb-0 leading-relaxed text-foreground">{task.dependencyLabel}</p>
      </div>
    )}
    {task.summary && (
      <div className="rounded-lg bg-secondary/45 p-3">
        <div className="mb-1 text-xs font-semibold text-foreground">{labels.summaryHeading}</div>
        <p className="m-0 text-xs leading-relaxed text-muted-foreground">{task.summary}</p>
      </div>
    )}
    {task.deliverables && task.deliverables.length > 0 && (
      <div className="space-y-2 border-t border-border/50 pt-3">
        <div className="text-xs font-semibold text-foreground">{labels.deliverablesHeading}</div>
        <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
          {task.deliverables.map((entry) => (
            <li key={entry} className="flex items-start gap-1.5 text-xs text-foreground">
              <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-success" aria-hidden="true" />
              <span>{entry}</span>
            </li>
          ))}
        </ul>
      </div>
    )}
  </>
);

const RoadmapDetailScrollBody = (
  props: Omit<RoadmapDetailPanelProps, "regionLabel" | "onClose"> & {
    effectiveStatus: AgentsRoadmapStatus;
  },
) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className={roadmapScrollAreaClass}
  >
    <div className="flex flex-col gap-3 p-4">
      {canUnblockRoadmapTask(props.task) && (
        <button
          type="button"
          disabled={props.isUnblocked}
          onClick={() => props.onUnblock(props.task)}
          className={roadmapPrimaryButtonClass}
        >
          <Unlock className="size-3.5" aria-hidden="true" />
          {props.isUnblocked
            ? props.labels.unblockedDoneTag
            : resolveUnblockButtonText(props.task, props.labels)}
        </button>
      )}
      <RoadmapDetailMetaGrid
        task={props.task}
        agent={props.agent}
        days={props.days}
        labels={props.labels}
        formatValue={props.formatValue}
      />
      <RoadmapProgressCard
        progressPercent={props.task.progressPercent}
        effectiveStatus={props.effectiveStatus}
        labels={props.labels}
      />
      <RoadmapDetailExtras
        task={props.task}
        effectiveStatus={props.effectiveStatus}
        labels={props.labels}
      />
    </div>
  </div>
);

export const RoadmapDetailPanel = (props: RoadmapDetailPanelProps) => {
  const headingId = useId();
  const effectiveStatus = resolveTaskStatusForBadge(
    props.task,
    props.isUnblocked ? [props.task.id] : [],
  );

  return (
    <aside
      aria-label={props.regionLabel}
      aria-labelledby={headingId}
      data-slot="agents-roadmap-detail"
      className="flex min-h-0 flex-col border-t border-border/60 bg-card @[900px]:border-t-0 @[900px]:border-l"
    >
      <RoadmapDetailHeader
        headingId={headingId}
        task={props.task}
        effectiveStatus={effectiveStatus}
        isUnblocked={props.isUnblocked}
        labels={props.labels}
        formatValue={props.formatValue}
        onClose={props.onClose}
      />
      <RoadmapDetailScrollBody
        task={props.task}
        agent={props.agent}
        days={props.days}
        effectiveStatus={effectiveStatus}
        isUnblocked={props.isUnblocked}
        labels={props.labels}
        formatValue={props.formatValue}
        onUnblock={props.onUnblock}
      />
    </aside>
  );
};
