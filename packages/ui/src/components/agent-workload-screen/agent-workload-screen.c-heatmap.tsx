"use client";

import {
  findWorkloadSlot,
  formatWorkloadDuration,
  formatWorkloadNumber,
  makeWorkloadSlotKey,
  resolveWorkloadHeatLevel,
} from "./agent-workload-screen.a-model.js";
import type {
  AgentWorkloadAgent,
  AgentWorkloadHeatLevel,
  AgentWorkloadScreenLabels,
  AgentWorkloadSlotSelection,
} from "./agent-workload-screen.types.js";
import {
  agentWorkloadCardClass,
  agentWorkloadCellVariants,
  agentWorkloadLegendSwatchVariants,
} from "./agent-workload-screen.variants.js";

const WORKLOAD_HEAT_LEVELS: readonly AgentWorkloadHeatLevel[] = [
  "idle",
  "low",
  "medium",
  "high",
  "critical",
];

const AgentWorkloadHeatLegend = ({ labels }: { labels: AgentWorkloadScreenLabels }) => (
  <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
    <span>{labels.legendLowLabel}</span>
    {WORKLOAD_HEAT_LEVELS.map((level) => (
      <span
        key={level}
        aria-hidden="true"
        className={agentWorkloadLegendSwatchVariants({ level })}
      />
    ))}
    <span>{labels.legendHighLabel}</span>
  </div>
);

const AgentWorkloadMatrixHead = ({
  hours,
  currentHour,
  labels,
}: {
  hours: readonly string[];
  currentHour: string;
  labels: AgentWorkloadScreenLabels;
}) => (
  <thead>
    <tr className="border-b border-border bg-card">
      <th
        scope="col"
        className="w-40 px-3 py-2.5 text-left text-[11px] font-medium text-muted-foreground"
      >
        {labels.agentColumnHeader}
      </th>
      {hours.map((hour) => {
        const isCurrent = hour === currentHour;
        return (
          <th
            key={hour}
            scope="col"
            data-current-hour={isCurrent ? "true" : undefined}
            className="px-1.5 py-2 text-center font-mono text-[11px] font-medium tabular-nums"
          >
            <span
              className={
                isCurrent
                  ? "inline-flex items-center justify-center rounded-md bg-primary px-1.5 py-0.5 text-primary-foreground"
                  : "text-muted-foreground"
              }
            >
              {hour}
            </span>
          </th>
        );
      })}
    </tr>
  </thead>
);

const AgentWorkloadHeatCell = ({
  agent,
  hour,
  currentHour,
  selectedSlotKey,
  labels,
  onSelectSlot,
}: {
  agent: AgentWorkloadAgent;
  hour: string;
  currentHour: string;
  selectedSlotKey: string;
  labels: AgentWorkloadScreenLabels;
  onSelectSlot: (selection: AgentWorkloadSlotSelection) => void;
}) => {
  const slot = findWorkloadSlot(agent, hour);
  const isCurrent = hour === currentHour;
  const isSelected = makeWorkloadSlotKey(agent.id, hour) === selectedSlotKey;
  const level = resolveWorkloadHeatLevel(slot.utilizationPercent);
  const percentText = String(Math.round(slot.utilizationPercent));

  return (
    <td className="p-1.5 align-middle">
      <button
        type="button"
        data-slot="agent-workload-cell"
        data-heat-level={level}
        data-current-hour={isCurrent ? "true" : undefined}
        data-selected={isSelected ? "true" : undefined}
        aria-pressed={isSelected}
        aria-label={labels.slotAriaLabel(agent.name, hour, percentText)}
        onClick={() =>
          onSelectSlot({
            agentId: agent.id,
            agentName: agent.name,
            hour,
            slot,
            isCurrentHour: isCurrent,
          })
        }
        className={agentWorkloadCellVariants({
          level,
          current: isCurrent,
          selected: isSelected,
        })}
      >
        <span>{percentText}%</span>
      </button>
    </td>
  );
};

const AgentWorkloadMatrixRow = ({
  agent,
  hours,
  currentHour,
  selectedSlotKey,
  labels,
  onSelectSlot,
}: {
  agent: AgentWorkloadAgent;
  hours: readonly string[];
  currentHour: string;
  selectedSlotKey: string;
  labels: AgentWorkloadScreenLabels;
  onSelectSlot: (selection: AgentWorkloadSlotSelection) => void;
}) => (
  <tr className="border-b border-border last:border-b-0">
    <th
      scope="row"
      aria-label={agent.name}
      className="px-3 py-2 text-left align-middle font-normal"
    >
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-xs font-semibold text-foreground">{agent.name}</span>
        <span className="truncate text-[11px] text-muted-foreground">{agent.role}</span>
      </span>
    </th>
    {hours.map((hour) => (
      <AgentWorkloadHeatCell
        key={hour}
        agent={agent}
        hour={hour}
        currentHour={currentHour}
        selectedSlotKey={selectedSlotKey}
        labels={labels}
        onSelectSlot={onSelectSlot}
      />
    ))}
  </tr>
);

const AgentWorkloadSlotMetric = ({ label, value }: { label: string; value: string }) => (
  <div className="rounded-lg bg-card px-2.5 py-2">
    <div className="text-[11px] text-muted-foreground">{label}</div>
    <div className="font-mono text-sm font-semibold text-foreground tabular-nums">{value}</div>
  </div>
);

const AgentWorkloadSlotDetailHeader = ({
  selection,
  labels,
}: {
  selection: AgentWorkloadSlotSelection;
  labels: AgentWorkloadScreenLabels;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2">
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs font-semibold text-foreground">{labels.slotDetailHeading}</span>
      <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-medium text-foreground">
        {selection.agentName} · {selection.hour}
      </span>
      {selection.isCurrentHour && (
        <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-medium text-primary-foreground">
          {labels.currentHourTag}
        </span>
      )}
    </div>
    {selection.slot.note && (
      <span className="text-xs text-muted-foreground">{selection.slot.note}</span>
    )}
  </div>
);

const AgentWorkloadSlotDetailBar = (p: {
  selection: AgentWorkloadSlotSelection | null;
  labels: AgentWorkloadScreenLabels;
  formatValue?: (val: number) => string;
}) => {
  if (!p.selection) {
    return (
      <p className="m-0 rounded-xl border border-border bg-background px-3.5 py-2.5 text-xs text-muted-foreground">
        {p.labels.slotDetailEmptyHint}
      </p>
    );
  }
  const { slot } = p.selection;
  return (
    <div
      data-slot="agent-workload-slot-detail"
      className="flex flex-col gap-2.5 rounded-xl border border-border bg-background p-3.5"
    >
      <AgentWorkloadSlotDetailHeader selection={p.selection} labels={p.labels} />
      <div className="grid grid-cols-2 gap-2.5 @[520px]:grid-cols-4">
        <AgentWorkloadSlotMetric
          label={p.labels.slotUtilizationLabel}
          value={`${Math.round(slot.utilizationPercent)}%`}
        />
        <AgentWorkloadSlotMetric
          label={p.labels.slotRunsLabel}
          value={formatWorkloadNumber(slot.runsCount, p.formatValue)}
        />
        <AgentWorkloadSlotMetric
          label={p.labels.slotQueuedLabel}
          value={formatWorkloadNumber(slot.queuedCount ?? 0, p.formatValue)}
        />
        <AgentWorkloadSlotMetric
          label={p.labels.slotWaitLabel}
          value={formatWorkloadDuration(slot.avgWaitSeconds ?? 0)}
        />
      </div>
    </div>
  );
};

export interface AgentWorkloadHeatmapProps {
  agents: readonly AgentWorkloadAgent[];
  hours: readonly string[];
  currentHour: string;
  selectedSlotKey: string;
  selectedSlot: AgentWorkloadSlotSelection | null;
  labels: AgentWorkloadScreenLabels;
  formatValue?: (val: number) => string;
  onSelectSlot: (selection: AgentWorkloadSlotSelection) => void;
}

export const AgentWorkloadHeatmap = (props: AgentWorkloadHeatmapProps) => (
  <section data-slot="agent-workload-heatmap" className={agentWorkloadCardClass}>
    <div className="flex flex-wrap items-start justify-between gap-2">
      <div className="flex flex-col gap-0.5">
        <h2 className="m-0 text-sm font-semibold text-foreground">{props.labels.heatmapHeading}</h2>
        <p className="m-0 text-[11px] text-muted-foreground">{props.labels.heatmapSubtitle}</p>
      </div>
      <AgentWorkloadHeatLegend labels={props.labels} />
    </div>
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className="overflow-x-auto rounded-xl border border-border bg-background outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <table className="w-full min-w-[620px] border-collapse">
        <AgentWorkloadMatrixHead
          hours={props.hours}
          currentHour={props.currentHour}
          labels={props.labels}
        />
        <tbody>
          {props.agents.map((agent) => (
            <AgentWorkloadMatrixRow
              key={agent.id}
              agent={agent}
              hours={props.hours}
              currentHour={props.currentHour}
              selectedSlotKey={props.selectedSlotKey}
              labels={props.labels}
              onSelectSlot={props.onSelectSlot}
            />
          ))}
        </tbody>
      </table>
    </div>
    <AgentWorkloadSlotDetailBar
      selection={props.selectedSlot}
      labels={props.labels}
      formatValue={props.formatValue}
    />
  </section>
);
