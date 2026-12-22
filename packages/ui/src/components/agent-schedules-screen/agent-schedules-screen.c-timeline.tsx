"use client";

import { Clock } from "lucide-react";
import {
  clampPercent,
  formatAgentSchedulesNumber,
  getTimelineRunStatusLabel,
} from "./agent-schedules-screen.a-model.js";
import type {
  AgentScheduleTimelineData,
  AgentScheduleTimelineRun,
  AgentSchedulesScreenLabels,
} from "./agent-schedules-screen.types.js";
import {
  agentSchedulesCardClass,
  agentSchedulesTimelineDotVariants,
  agentSchedulesTimelinePillVariants,
} from "./agent-schedules-screen.variants.js";

const AgentScheduleTimelineLegend = ({ labels }: { labels: AgentSchedulesScreenLabels }) => (
  <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground">
    <span className="inline-flex items-center gap-1.5">
      <span className="size-2.5 rounded-full bg-success" aria-hidden="true" />
      <span>{labels.legendCompleted}</span>
    </span>
    <span className="inline-flex items-center gap-1.5">
      <span
        className="h-2.5 w-4 rounded-full border border-border bg-secondary/75 ring-1 ring-ring/45"
        aria-hidden="true"
      />
      <span>{labels.legendRunning}</span>
    </span>
    <span className="inline-flex items-center gap-1.5">
      <span className="size-2.5 rounded-full border-2 border-border bg-card" aria-hidden="true" />
      <span>{labels.legendUpcoming}</span>
    </span>
    <span className="inline-flex items-center gap-1.5">
      <span className="size-2.5 rounded-full bg-destructive" aria-hidden="true" />
      <span>{labels.legendFailed}</span>
    </span>
  </div>
);

const AgentScheduleRunningPill = ({
  run,
  selected,
  ariaLabel,
  formatValue,
  onSelectRun,
}: {
  run: AgentScheduleTimelineRun;
  selected: boolean;
  ariaLabel: string;
  formatValue?: (val: number) => string;
  onSelectRun: (scheduleId: string) => void;
}) => {
  const progress = clampPercent(run.progressPercent ?? 45);
  return (
    <button
      type="button"
      data-slot="agent-schedules-running-pill"
      data-schedule-id={run.scheduleId}
      aria-pressed={selected}
      aria-label={ariaLabel}
      onClick={() => onSelectRun(run.scheduleId)}
      className={agentSchedulesTimelinePillVariants({ selected })}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 bg-info/12"
        style={{ width: `${progress}%` }}
      />
      <span className="relative z-10 max-w-[116px] truncate text-foreground">
        {run.scheduleName}
      </span>
      <span className="relative z-10 font-mono text-[10px] font-semibold text-info tabular-nums">
        {formatAgentSchedulesNumber(progress, formatValue)}%
      </span>
    </button>
  );
};

const AgentScheduleTimelineNode = ({
  run,
  selected,
  labels,
  formatValue,
  onSelectRun,
}: {
  run: AgentScheduleTimelineRun;
  selected: boolean;
  labels: AgentSchedulesScreenLabels;
  formatValue?: (val: number) => string;
  onSelectRun: (scheduleId: string) => void;
}) => {
  const leftPercent = clampPercent(run.positionPercent);
  const statusLabel = getTimelineRunStatusLabel(run.status, labels);
  const ariaLabel = labels.timelineRunAriaLabel(run.scheduleName, run.timeLabel, statusLabel);

  return (
    <div
      className="absolute top-1/2 z-10 -translate-x-1/2 -translate-y-1/2"
      style={{ left: `${leftPercent}%` }}
    >
      {run.status === "running" ? (
        <AgentScheduleRunningPill
          run={run}
          selected={selected}
          ariaLabel={ariaLabel}
          formatValue={formatValue}
          onSelectRun={onSelectRun}
        />
      ) : (
        <button
          type="button"
          data-slot="agent-schedules-timeline-dot"
          data-schedule-id={run.scheduleId}
          aria-pressed={selected}
          aria-label={ariaLabel}
          title={`${run.scheduleName} · ${run.timeLabel}`}
          onClick={() => onSelectRun(run.scheduleId)}
          className={agentSchedulesTimelineDotVariants({ status: run.status, selected })}
        />
      )}
    </div>
  );
};

const AgentScheduleNowMarker = ({
  nowPercent,
  currentTimeLabel,
  nowMarkerPrefix,
}: {
  nowPercent: number;
  currentTimeLabel: string;
  nowMarkerPrefix: string;
}) => (
  <div
    data-slot="agent-schedules-now-marker"
    className="pointer-events-none absolute top-2 bottom-2 z-20 -translate-x-1/2"
    style={{ left: `${nowPercent}%` }}
  >
    <span className="inline-flex -translate-x-1/2 rounded-full bg-primary px-2 py-0.5 font-mono text-[10px] font-semibold whitespace-nowrap text-primary-foreground tabular-nums">
      {nowMarkerPrefix}
      {currentTimeLabel}
    </span>
    <div className="mx-auto mt-1 h-[calc(100%-22px)] w-0.5 bg-primary" />
  </div>
);

interface AgentScheduleTimelineTrackProps {
  timeline: AgentScheduleTimelineData;
  sortedRuns: readonly AgentScheduleTimelineRun[];
  selectedScheduleId: string | null;
  labels: AgentSchedulesScreenLabels;
  formatValue?: (val: number) => string;
  onSelectScheduleId: (scheduleId: string) => void;
}

const AgentScheduleTimelineTrack = (props: AgentScheduleTimelineTrackProps) => {
  const nowPercent = clampPercent(props.timeline.currentPositionPercent);
  return (
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className="overflow-x-auto pb-1 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      <div className="relative min-w-[640px] rounded-xl border border-border bg-background px-4 pt-9 pb-4">
        <AgentScheduleNowMarker
          nowPercent={nowPercent}
          currentTimeLabel={props.timeline.currentTimeLabel}
          nowMarkerPrefix={props.labels.nowMarkerPrefix}
        />
        <div className="relative h-12">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-border"
          />
          {props.sortedRuns.map((run) => (
            <AgentScheduleTimelineNode
              key={run.id}
              run={run}
              selected={props.selectedScheduleId === run.scheduleId}
              labels={props.labels}
              formatValue={props.formatValue}
              onSelectRun={props.onSelectScheduleId}
            />
          ))}
        </div>
        <div className="mt-2 flex items-center justify-between gap-2 border-t border-border pt-2">
          {props.timeline.hours.map((hour) => (
            <span key={hour} className="font-mono text-[10px] text-muted-foreground tabular-nums">
              {hour}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export interface AgentSchedulesTimelineProps {
  timeline: AgentScheduleTimelineData;
  runs: readonly AgentScheduleTimelineRun[];
  selectedScheduleId: string | null;
  labels: AgentSchedulesScreenLabels;
  formatValue?: (val: number) => string;
  onSelectScheduleId: (scheduleId: string) => void;
}

export const AgentSchedulesTimeline = ({
  timeline,
  runs,
  selectedScheduleId,
  labels,
  formatValue,
  onSelectScheduleId,
}: AgentSchedulesTimelineProps) => {
  const sortedRuns = [...runs];
  sortedRuns.sort((a, b) => a.positionPercent - b.positionPercent);

  return (
    <section
      data-slot="agent-schedules-timeline"
      aria-label={labels.timelineAriaLabel}
      className={agentSchedulesCardClass}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Clock className="size-4 text-info" aria-hidden="true" />
          <h2 className="m-0 text-sm font-semibold text-foreground">{labels.timelineHeading}</h2>
          {timeline.windowLabel && (
            <span className="rounded-full bg-secondary px-2 py-0.5 font-mono text-[11px] text-foreground">
              {timeline.windowLabel}
            </span>
          )}
        </div>
        <AgentScheduleTimelineLegend labels={labels} />
      </div>
      <AgentScheduleTimelineTrack
        timeline={timeline}
        sortedRuns={sortedRuns}
        selectedScheduleId={selectedScheduleId}
        labels={labels}
        formatValue={formatValue}
        onSelectScheduleId={onSelectScheduleId}
      />
    </section>
  );
};
