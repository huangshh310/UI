"use client";

/**
 * AgentGuardrailsScreen 中部 1 分钟实时拦截泳道与触发事件明细流。
 */
import { Activity, Clock } from "lucide-react";
import {
  formatGuardrailNumber,
  getGuardrailEventStatusLabel,
  getGuardrailSeverityLabel,
  GUARDRAIL_SEVERITY_LANES,
  GUARDRAIL_TIMELINE_TICKS,
  resolveGuardrailEventPosition,
} from "./agent-guardrails-screen.a-model.js";
import type {
  AgentGuardrailEvent,
  AgentGuardrailsLabels,
  AgentGuardrailSeverity,
  AgentGuardrailSeverityFilter,
} from "./agent-guardrails-screen.types.js";
import {
  agentGuardrailsEventRowVariants,
  agentGuardrailsEventStatusVariants,
  agentGuardrailsFilterChipVariants,
  agentGuardrailsLaneMarkerVariants,
  agentGuardrailsScrollAreaClass,
  agentGuardrailsSeverityBadgeVariants,
} from "./agent-guardrails-screen.variants.js";

export interface GuardrailsLanesPaneProps {
  regionLabel: string;
  windowLabel: string;
  events: readonly AgentGuardrailEvent[];
  selectedEventId: string;
  severityFilter: AgentGuardrailSeverityFilter;
  labels: AgentGuardrailsLabels;
  formatValue?: (value: number) => string;
  onSeverityFilterChange: (filter: AgentGuardrailSeverityFilter) => void;
  onSelectEvent: (eventId: string) => void;
}

const GuardrailsFilterChips = ({
  severityFilter,
  labels,
  onSeverityFilterChange,
}: Pick<GuardrailsLanesPaneProps, "severityFilter" | "labels" | "onSeverityFilterChange">) => (
  <fieldset className="m-0 flex flex-wrap items-center gap-1 border-0 p-0">
    <legend className="sr-only">{labels.filterLegend}</legend>
    <button
      type="button"
      aria-pressed={severityFilter === "all"}
      onClick={() => onSeverityFilterChange("all")}
      className={agentGuardrailsFilterChipVariants({ active: severityFilter === "all" })}
    >
      {labels.filterAll}
    </button>
    <button
      type="button"
      aria-pressed={severityFilter === "needs_review"}
      onClick={() => onSeverityFilterChange("needs_review")}
      className={agentGuardrailsFilterChipVariants({ active: severityFilter === "needs_review" })}
    >
      {labels.filterNeedsReview}
    </button>
    {GUARDRAIL_SEVERITY_LANES.map((severity) => (
      <button
        key={severity}
        type="button"
        aria-pressed={severityFilter === severity}
        onClick={() => onSeverityFilterChange(severity)}
        className={agentGuardrailsFilterChipVariants({ active: severityFilter === severity })}
      >
        {getGuardrailSeverityLabel(severity, labels)}
      </button>
    ))}
  </fieldset>
);

interface GuardrailSwimlaneRowProps {
  severity: AgentGuardrailSeverity;
  events: readonly AgentGuardrailEvent[];
  selectedEventId: string;
  labels: AgentGuardrailsLabels;
  formatValue?: (value: number) => string;
  onSelectEvent: (eventId: string) => void;
}

const GuardrailSwimlaneRow = (props: GuardrailSwimlaneRowProps) => (
  <div
    data-slot="agent-guardrails-swimlane"
    data-severity={props.severity}
    className="grid grid-cols-[88px_minmax(0,1fr)] items-center gap-2 border-b border-border/50 bg-card py-2 last:border-b-0"
  >
    <div className="flex items-center justify-between gap-1.5">
      <span className={agentGuardrailsSeverityBadgeVariants({ severity: props.severity })}>
        {getGuardrailSeverityLabel(props.severity, props.labels)}
      </span>
      <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
        {formatGuardrailNumber(props.events.length, props.formatValue)}
      </span>
    </div>
    <div className="relative h-7 rounded-md bg-secondary/50">
      {props.events.map((event) => {
        const leftPercent = resolveGuardrailEventPosition(event.offsetSec);
        const isSelected = event.id === props.selectedEventId;
        return (
          <button
            key={event.id}
            type="button"
            aria-pressed={isSelected}
            aria-label={`${event.ruleName} · ${event.target} · ${event.timestamp}`}
            data-slot="agent-guardrails-lane-marker"
            data-event-id={event.id}
            style={{ left: `${leftPercent}%` }}
            onClick={() => props.onSelectEvent(event.id)}
            className={agentGuardrailsLaneMarkerVariants({
              severity: event.severity,
              selected: isSelected,
            })}
          >
            <span className="max-w-[96px] truncate">{event.ruleName}</span>
          </button>
        );
      })}
    </div>
  </div>
);

const GuardrailEventRow = ({
  event,
  selected,
  labels,
  onSelect,
}: {
  event: AgentGuardrailEvent;
  selected: boolean;
  labels: AgentGuardrailsLabels;
  onSelect: (eventId: string) => void;
}) => (
  <button
    type="button"
    aria-pressed={selected}
    aria-label={`${event.ruleName} · ${event.target}`}
    data-slot="agent-guardrails-event-row"
    data-event-id={event.id}
    data-status={event.status}
    onClick={() => onSelect(event.id)}
    className={agentGuardrailsEventRowVariants({ selected })}
  >
    <div className="flex min-w-0 items-center gap-2">
      <span className={agentGuardrailsSeverityBadgeVariants({ severity: event.severity })}>
        {getGuardrailSeverityLabel(event.severity, labels)}
      </span>
      <div className="min-w-0">
        <p className="m-0 truncate text-xs font-semibold text-foreground">{event.ruleName}</p>
        <p className="m-0 truncate text-[11px] text-muted-foreground">
          {event.agentName} → <span className="font-mono">{event.target}</span>
        </p>
      </div>
    </div>
    <div className="flex shrink-0 items-center gap-2">
      <span className={agentGuardrailsEventStatusVariants({ status: event.status })}>
        {getGuardrailEventStatusLabel(event.status, labels)}
      </span>
      <span className="inline-flex items-center gap-1 font-mono text-[10px] text-muted-foreground tabular-nums">
        <Clock className="size-3" aria-hidden="true" />
        {event.timestamp}
      </span>
    </div>
  </button>
);

const GuardrailsTimelineHeader = (
  props: Pick<
    GuardrailsLanesPaneProps,
    "windowLabel" | "severityFilter" | "labels" | "onSeverityFilterChange"
  >,
) => (
  <div className="flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5">
    <div className="flex items-center gap-2">
      <Activity className="size-3.5 text-muted-foreground" aria-hidden="true" />
      <h2 className="m-0 text-xs font-semibold text-foreground">{props.labels.lanesHeading}</h2>
      <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground tabular-nums">
        {props.windowLabel}
      </span>
    </div>
    <GuardrailsFilterChips
      severityFilter={props.severityFilter}
      labels={props.labels}
      onSeverityFilterChange={props.onSeverityFilterChange}
    />
  </div>
);

const GuardrailsEventFeed = ({
  events,
  selectedEventId,
  labels,
  onSelectEvent,
}: Pick<GuardrailsLanesPaneProps, "events" | "selectedEventId" | "labels" | "onSelectEvent">) => (
  <div className="space-y-1.5 pt-1">
    <h3 className="m-0 text-xs font-semibold text-foreground">{labels.eventListHeading}</h3>
    {events.length === 0 ? (
      <p className="m-0 rounded-lg bg-secondary/35 px-4 py-6 text-center text-xs text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)]">
        {labels.emptyEventsHint}
      </p>
    ) : (
      <div className="flex flex-col border-t border-border/50 bg-card">
        {events.map((event) => (
          <GuardrailEventRow
            key={event.id}
            event={event}
            selected={event.id === selectedEventId}
            labels={labels}
            onSelect={onSelectEvent}
          />
        ))}
      </div>
    )}
  </div>
);

export const GuardrailsLanesPane = (props: GuardrailsLanesPaneProps) => (
  <section
    aria-label={props.regionLabel}
    data-slot="agent-guardrails-lanes"
    className="flex min-h-0 flex-1 flex-col bg-card"
  >
    <GuardrailsTimelineHeader
      windowLabel={props.windowLabel}
      severityFilter={props.severityFilter}
      labels={props.labels}
      onSeverityFilterChange={props.onSeverityFilterChange}
    />
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={`${agentGuardrailsScrollAreaClass} flex flex-col gap-3 px-4 py-3`}
    >
      <div className="grid grid-cols-[88px_minmax(0,1fr)] items-center gap-2">
        <span className="text-[10px] font-medium text-muted-foreground">{props.windowLabel}</span>
        <div className="flex items-center justify-between font-mono text-[10px] text-muted-foreground tabular-nums">
          {GUARDRAIL_TIMELINE_TICKS.map((tick) => (
            <span key={tick}>{tick}</span>
          ))}
        </div>
      </div>
      <div className="flex flex-col border-y border-border/50 bg-card">
        {GUARDRAIL_SEVERITY_LANES.map((severity) => (
          <GuardrailSwimlaneRow
            key={severity}
            severity={severity}
            events={props.events.filter((event) => event.severity === severity)}
            selectedEventId={props.selectedEventId}
            labels={props.labels}
            formatValue={props.formatValue}
            onSelectEvent={props.onSelectEvent}
          />
        ))}
      </div>
      <GuardrailsEventFeed
        events={props.events}
        selectedEventId={props.selectedEventId}
        labels={props.labels}
        onSelectEvent={props.onSelectEvent}
      />
    </div>
  </section>
);
