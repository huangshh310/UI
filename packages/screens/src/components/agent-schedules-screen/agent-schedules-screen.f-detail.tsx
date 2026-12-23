"use client";

import { Bot, Clock, Repeat, X } from "lucide-react";
import { useId } from "react";
import {
  getScheduleStatusLabel,
  getTimelineRunStatusLabel,
  resolveScheduleDisplayStatus,
} from "./agent-schedules-screen.a-model.js";
import type {
  AgentScheduleItem,
  AgentScheduleLastStatus,
  AgentScheduleTimelineRun,
  AgentSchedulesScreenLabels,
} from "./agent-schedules-screen.types.js";
import {
  agentSchedulesSecondaryBtnClass,
  agentSchedulesStatusBadgeVariants,
} from "./agent-schedules-screen.variants.js";

const TIMELINE_RUN_TO_BADGE: Record<
  AgentScheduleTimelineRun["status"],
  "succeeded" | "running" | "failed" | "idle"
> = {
  completed: "succeeded",
  running: "running",
  failed: "failed",
  upcoming: "idle",
};

const AgentScheduleDetailHeader = ({
  name,
  displayStatus,
  labels,
  onClose,
}: {
  name: string;
  displayStatus: AgentScheduleLastStatus | "paused";
  labels: AgentSchedulesScreenLabels;
  onClose: () => void;
}) => (
  <div className="flex min-h-10 shrink-0 items-center justify-between gap-2 border-b border-border/60 bg-card px-3.5 py-1.5">
    <div className="flex min-w-0 items-center gap-1.5">
      <h3 className="m-0 truncate text-[12px] font-semibold text-foreground">{name}</h3>
      <span className={agentSchedulesStatusBadgeVariants({ status: displayStatus })}>
        {getScheduleStatusLabel(displayStatus, labels)}
      </span>
    </div>
    <button
      type="button"
      aria-label={labels.dialogCancel}
      onClick={onClose}
      className={agentSchedulesSecondaryBtnClass}
    >
      <X className="size-3.5" aria-hidden="true" />
    </button>
  </div>
);

const AgentScheduleDetailMeta = ({
  schedule,
  enabled,
  labels,
}: {
  schedule: AgentScheduleItem;
  enabled: boolean;
  labels: AgentSchedulesScreenLabels;
}) => (
  <dl className="m-0 flex flex-col gap-2 rounded-xl bg-card p-3 shadow-[0_0_0_0.5px_var(--ui-border)]">
    <div className="flex items-center justify-between gap-2 text-[11.5px]">
      <dt className="inline-flex items-center gap-1 text-muted-foreground">
        <Repeat className="size-3" aria-hidden="true" />
        <span>{labels.cadencePrefix}</span>
      </dt>
      <dd className="m-0 rounded-[5px] bg-secondary/80 px-1.5 py-0.5 font-mono text-[10.5px] text-foreground tabular-nums">
        {schedule.cadenceLabel}
      </dd>
    </div>
    <div className="flex items-center justify-between gap-2 border-t border-border/50 pt-2 text-[11.5px]">
      <dt className="inline-flex items-center gap-1 text-muted-foreground">
        <Clock className="size-3" aria-hidden="true" />
        <span>{labels.nextRunPrefix}</span>
      </dt>
      <dd className="m-0 rounded-[5px] bg-secondary/80 px-1.5 py-0.5 font-mono text-[10.5px] text-foreground tabular-nums">
        {enabled ? schedule.nextRunCountdown : labels.pausedCountdownLabel}
      </dd>
    </div>
    <div className="flex items-center justify-between gap-2 border-t border-border/50 pt-2 text-[11.5px]">
      <dt className="inline-flex items-center gap-1 text-muted-foreground">
        <Bot className="size-3" aria-hidden="true" />
        <span>{labels.agentPrefix}</span>
      </dt>
      <dd className="m-0 truncate text-[11.5px] font-medium text-foreground">
        {schedule.agentName}
      </dd>
    </div>
  </dl>
);

const AgentScheduleDetailRuns = ({
  runs,
  labels,
}: {
  runs: readonly AgentScheduleTimelineRun[];
  labels: AgentSchedulesScreenLabels;
}) => {
  if (runs.length === 0) return null;
  return (
    <div className="overflow-hidden rounded-xl bg-card shadow-[0_0_0_0.5px_var(--ui-border)]">
      <div className="border-b border-border/50 px-3 py-2 text-[11.5px] font-semibold text-foreground">
        {labels.timelineHeading}
      </div>
      <ul className="m-0 flex list-none flex-col divide-y divide-border/50 p-0">
        {runs.map((run) => (
          <li
            key={run.id}
            className="flex items-center justify-between gap-2 px-3 py-2 text-[11.5px]"
          >
            <span className="font-mono text-foreground tabular-nums">{run.timeLabel}</span>
            <span
              className={agentSchedulesStatusBadgeVariants({
                status: TIMELINE_RUN_TO_BADGE[run.status],
              })}
            >
              {getTimelineRunStatusLabel(run.status, labels)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export interface AgentSchedulesDetailDockProps {
  schedule: AgentScheduleItem | null;
  enabled: boolean;
  triggeredIds: readonly string[];
  runs: readonly AgentScheduleTimelineRun[];
  labels: AgentSchedulesScreenLabels;
  onClose: () => void;
}

export const AgentSchedulesDetailDock = (props: AgentSchedulesDetailDockProps) => {
  const dockId = useId();
  if (!props.schedule) return null;
  const displayStatus = resolveScheduleDisplayStatus(
    props.schedule,
    props.enabled,
    props.triggeredIds,
  );
  const scheduleRuns = props.runs.filter((run) => run.scheduleId === props.schedule?.id);

  return (
    <aside
      aria-label={`${props.schedule.name} (${dockId})`}
      data-slot="agent-schedules-detail-dock"
      data-schedule-id={props.schedule.id}
      className="flex min-h-0 flex-col border-t border-border/60 bg-card @[960px]:w-[300px] @[960px]:shrink-0 @[960px]:border-t-0 @[960px]:border-l"
    >
      <AgentScheduleDetailHeader
        name={props.schedule.name}
        displayStatus={displayStatus}
        labels={props.labels}
        onClose={props.onClose}
      />
      <div
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-3.5 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
      >
        {props.schedule.description && (
          <p className="m-0 text-xs leading-relaxed text-muted-foreground">
            {props.schedule.description}
          </p>
        )}
        <AgentScheduleDetailMeta
          schedule={props.schedule}
          enabled={props.enabled}
          labels={props.labels}
        />
        <AgentScheduleDetailRuns runs={scheduleRuns} labels={props.labels} />
      </div>
    </aside>
  );
};
