"use client";

import { Bot, Clock, Play, Repeat } from "lucide-react";
import {
  AGENT_SCHEDULE_STATUS_FILTERS,
  clampPercent,
  formatAgentSchedulesNumber,
  getScheduleFilterLabel,
  getScheduleStatusLabel,
  resolveScheduleDisplayStatus,
  resolveScheduleEnabled,
} from "./agent-schedules-screen.a-model.js";
import type {
  AgentScheduleItem,
  AgentScheduleStatusFilter,
  AgentSchedulesScreenLabels,
} from "./agent-schedules-screen.types.js";
import {
  agentSchedulesCardClass,
  agentSchedulesFilterChipVariants,
  agentSchedulesRowVariants,
  agentSchedulesSecondaryBtnClass,
  agentSchedulesStatusBadgeVariants,
  agentSchedulesSwitchThumbVariants,
  agentSchedulesSwitchTrackVariants,
} from "./agent-schedules-screen.variants.js";

const AgentScheduleProgressStrip = ({
  percent,
  formatValue,
}: {
  percent: number;
  formatValue?: (val: number) => string;
}) => {
  const clamped = clampPercent(percent);
  return (
    <div className="flex items-center gap-1.5">
      <progress value={clamped} max={100} className="sr-only" />
      <div aria-hidden="true" className="h-1.5 w-20 overflow-hidden rounded-full bg-secondary">
        <div className="h-full rounded-full bg-signal" style={{ width: `${clamped}%` }} />
      </div>
      <span className="font-mono text-[10.5px] font-medium text-info tabular-nums">
        {formatAgentSchedulesNumber(clamped, formatValue)}%
      </span>
    </div>
  );
};

const AgentScheduleRowMeta = ({
  item,
  enabled,
  isRunning,
  isTriggered,
  progress,
  labels,
  formatValue,
}: {
  item: AgentScheduleItem;
  enabled: boolean;
  isRunning: boolean;
  isTriggered: boolean;
  progress: number;
  labels: AgentSchedulesScreenLabels;
  formatValue?: (val: number) => string;
}) => (
  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-muted-foreground">
    <span className="inline-flex items-center gap-1 rounded-[5px] bg-secondary/75 px-1.5 py-0.5 font-mono text-[10.5px] text-foreground tabular-nums">
      <Clock className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />
      <span>
        {labels.nextRunPrefix}
        {enabled ? item.nextRunCountdown : labels.pausedCountdownLabel}
      </span>
    </span>
    <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
      <Bot className="size-3 shrink-0" aria-hidden="true" />
      <span>
        {labels.agentPrefix}
        {item.agentName}
      </span>
    </span>
    {(item.lastRunAt || isTriggered) && (
      <span className="rounded-[5px] bg-secondary/55 px-1.5 py-0.5 font-mono text-[10.5px] text-muted-foreground tabular-nums">
        {labels.lastRunPrefix}
        {isTriggered ? labels.justTriggeredLabel : item.lastRunAt}
      </span>
    )}
    {isRunning && <AgentScheduleProgressStrip percent={progress} formatValue={formatValue} />}
  </div>
);

const AgentScheduleRowActions = ({
  item,
  enabled,
  isRunning,
  labels,
  onRunNow,
  onToggle,
}: {
  item: AgentScheduleItem;
  enabled: boolean;
  isRunning: boolean;
  labels: AgentSchedulesScreenLabels;
  onRunNow: (schedule: AgentScheduleItem) => void;
  onToggle: (schedule: AgentScheduleItem, nextEnabled: boolean) => void;
}) => (
  <div className="flex shrink-0 items-center gap-2.5 rounded-lg bg-card px-2 py-1 shadow-[0_0_0_0.5px_var(--ui-border)]">
    <button
      type="button"
      disabled={isRunning}
      aria-label={labels.runNowAriaLabel(item.name)}
      onClick={() => onRunNow(item)}
      className={agentSchedulesSecondaryBtnClass}
    >
      <Play className="size-3" aria-hidden="true" />
      <span>{isRunning ? labels.runningActionLabel : labels.runNowAction}</span>
    </button>
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      aria-label={labels.toggleScheduleAriaLabel(item.name)}
      onClick={() => onToggle(item, !enabled)}
      className={agentSchedulesSwitchTrackVariants({ checked: enabled })}
    >
      <span className={agentSchedulesSwitchThumbVariants({ checked: enabled })} />
    </button>
  </div>
);

interface AgentScheduleRowProps {
  item: AgentScheduleItem;
  enabled: boolean;
  selected: boolean;
  triggeredIds: readonly string[];
  labels: AgentSchedulesScreenLabels;
  formatValue?: (val: number) => string;
  onSelect: (schedule: AgentScheduleItem) => void;
  onRunNow: (schedule: AgentScheduleItem) => void;
  onToggle: (schedule: AgentScheduleItem, nextEnabled: boolean) => void;
}

const AgentScheduleRowTitleLine = ({
  item,
  displayStatus,
  labels,
  onSelect,
}: {
  item: AgentScheduleItem;
  displayStatus: ReturnType<typeof resolveScheduleDisplayStatus>;
  labels: AgentSchedulesScreenLabels;
  onSelect: (schedule: AgentScheduleItem) => void;
}) => (
  <div className="flex flex-wrap items-center gap-1.5">
    <button
      type="button"
      onClick={() => onSelect(item)}
      className="cursor-pointer appearance-none border-0 bg-transparent p-0 text-left text-[13px] font-semibold text-foreground outline-none hover:text-signal focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      {item.name}
    </button>
    <span className="inline-flex items-center gap-1 rounded-[5px] bg-secondary/80 px-1.5 py-0.5 font-mono text-[10.5px] font-medium text-foreground tabular-nums">
      <Repeat className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />
      <span>
        {labels.cadencePrefix}
        {item.cadenceLabel}
      </span>
    </span>
    <span className={agentSchedulesStatusBadgeVariants({ status: displayStatus })}>
      {getScheduleStatusLabel(displayStatus, labels)}
    </span>
  </div>
);

const AgentScheduleRow = (props: AgentScheduleRowProps) => {
  const displayStatus = resolveScheduleDisplayStatus(props.item, props.enabled, props.triggeredIds);
  const isRunning = displayStatus === "running";
  const isTriggered = props.triggeredIds.includes(props.item.id);
  const progress = props.item.runningProgressPercent ?? (isTriggered ? 18 : 0);

  return (
    <li
      data-slot="agent-schedules-item"
      data-schedule-id={props.item.id}
      className={agentSchedulesRowVariants({ selected: props.selected })}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <AgentScheduleRowTitleLine
          item={props.item}
          displayStatus={displayStatus}
          labels={props.labels}
          onSelect={props.onSelect}
        />
        {props.item.description && (
          <p className="m-0 text-xs text-muted-foreground">{props.item.description}</p>
        )}
        <AgentScheduleRowMeta
          item={props.item}
          enabled={props.enabled}
          isRunning={isRunning}
          isTriggered={isTriggered}
          progress={progress}
          labels={props.labels}
          formatValue={props.formatValue}
        />
      </div>
      <AgentScheduleRowActions
        item={props.item}
        enabled={props.enabled}
        isRunning={isRunning}
        labels={props.labels}
        onRunNow={props.onRunNow}
        onToggle={props.onToggle}
      />
    </li>
  );
};

export interface AgentSchedulesListProps {
  schedules: readonly AgentScheduleItem[];
  selectedScheduleId: string | null;
  statusFilter: AgentScheduleStatusFilter;
  controlledEnabledMap?: Readonly<Record<string, boolean>>;
  localEnabledMap: Readonly<Record<string, boolean>>;
  triggeredIds: readonly string[];
  labels: AgentSchedulesScreenLabels;
  formatValue?: (val: number) => string;
  onStatusFilterChange: (filter: AgentScheduleStatusFilter) => void;
  onSelectSchedule: (schedule: AgentScheduleItem) => void;
  onRunNow: (schedule: AgentScheduleItem) => void;
  onToggleSchedule: (schedule: AgentScheduleItem, nextEnabled: boolean) => void;
}

export const AgentSchedulesList = (props: AgentSchedulesListProps) => (
  <section data-slot="agent-schedules-list" className={agentSchedulesCardClass}>
    <div className="flex min-h-10 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5">
      <h2 className="m-0 text-[12px] font-semibold text-foreground">{props.labels.listHeading}</h2>
      <fieldset className="m-0 flex flex-wrap items-center gap-1.5 border-0 p-0">
        <legend className="sr-only">{props.labels.filterLegend}</legend>
        {AGENT_SCHEDULE_STATUS_FILTERS.map((filter) => (
          <button
            key={filter}
            type="button"
            aria-pressed={props.statusFilter === filter}
            onClick={() => props.onStatusFilterChange(filter)}
            className={agentSchedulesFilterChipVariants({ active: props.statusFilter === filter })}
          >
            {getScheduleFilterLabel(filter, props.labels)}
          </button>
        ))}
      </fieldset>
    </div>
    {props.schedules.length === 0 ? (
      <p className="m-0 border-b border-border/50 bg-card px-4 py-8 text-center text-xs text-muted-foreground">
        {props.labels.noMatchingSchedules}
      </p>
    ) : (
      <ul className="m-0 flex list-none flex-col p-0">
        {props.schedules.map((item) => (
          <AgentScheduleRow
            key={item.id}
            item={item}
            enabled={resolveScheduleEnabled(
              item,
              props.controlledEnabledMap,
              props.localEnabledMap,
            )}
            selected={props.selectedScheduleId === item.id}
            triggeredIds={props.triggeredIds}
            labels={props.labels}
            formatValue={props.formatValue}
            onSelect={props.onSelectSchedule}
            onRunNow={props.onRunNow}
            onToggle={props.onToggleSchedule}
          />
        ))}
      </ul>
    )}
  </section>
);
