"use client";

import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import {
  formatAgentAnalyticsCost,
  formatAgentAnalyticsCount,
  formatAgentAnalyticsTokens,
  resolveAgentAnalyticsTone,
} from "./agent-analytics-screen.a-model.js";
import type {
  AgentAnalyticsModelItem,
  AgentAnalyticsModelSortKey,
  AgentAnalyticsScreenLabels,
  AgentAnalyticsSortDirection,
} from "./agent-analytics-screen.types.js";
import {
  agentAnalyticsBarFillVariants,
  agentAnalyticsCardClass,
  agentAnalyticsGhostBtnClass,
  agentAnalyticsRowVariants,
  agentAnalyticsToneDotVariants,
} from "./agent-analytics-screen.variants.js";

const AgentAnalyticsSortHeader = ({
  colKey,
  label,
  activeKey,
  direction,
  onSort,
}: {
  colKey: AgentAnalyticsModelSortKey;
  label: string;
  activeKey: AgentAnalyticsModelSortKey;
  direction: AgentAnalyticsSortDirection;
  onSort: (key: AgentAnalyticsModelSortKey) => void;
}) => {
  const isActive = activeKey === colKey;
  const ariaSort = isActive ? (direction === "asc" ? "ascending" : "descending") : "none";
  return (
    <th
      scope="col"
      aria-sort={ariaSort}
      className="px-3 py-2 text-right text-[11px] font-medium text-muted-foreground"
    >
      <button
        type="button"
        onClick={() => onSort(colKey)}
        className="box-border inline-flex cursor-pointer appearance-none items-center gap-1 rounded border-0 bg-transparent p-0 text-[11px] font-medium text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span>{label}</span>
        {!isActive && <ArrowUpDown className="size-3" aria-hidden="true" />}
        {isActive && direction === "asc" && (
          <ArrowUp className="size-3 text-info" aria-hidden="true" />
        )}
        {isActive && direction === "desc" && (
          <ArrowDown className="size-3 text-info" aria-hidden="true" />
        )}
      </button>
    </th>
  );
};

const AgentAnalyticsModelNameCell = ({
  model,
  tone,
  selected,
  ariaLabel,
  onSelectModel,
}: {
  model: AgentAnalyticsModelItem;
  tone: ReturnType<typeof resolveAgentAnalyticsTone>;
  selected: boolean;
  ariaLabel: string;
  onSelectModel: (model: AgentAnalyticsModelItem) => void;
}) => (
  <td className="px-3 py-2.5">
    <button
      type="button"
      aria-pressed={selected}
      aria-label={ariaLabel}
      onClick={() => onSelectModel(model)}
      className="box-border flex w-full cursor-pointer appearance-none items-center gap-2.5 rounded border-0 bg-transparent p-0 text-left outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <span aria-hidden="true" className={agentAnalyticsToneDotVariants({ tone })} />
      <span className="flex min-w-0 flex-col">
        <span className="truncate font-mono text-xs font-semibold text-foreground">
          {model.name}
        </span>
        {model.tier && (
          <span className="truncate text-[11px] text-muted-foreground">{model.tier}</span>
        )}
      </span>
    </button>
  </td>
);

const AgentAnalyticsShareCell = ({
  callsLabel,
  sharePercent,
  tone,
}: {
  callsLabel: string;
  sharePercent: number;
  tone: ReturnType<typeof resolveAgentAnalyticsTone>;
}) => (
  <td aria-label={`${callsLabel} ${sharePercent.toFixed(1)}%`} className="px-3 py-2.5 text-right">
    <span className="ml-auto flex w-40 flex-col gap-1">
      <span className="flex items-center justify-between gap-2 font-mono text-[11px] tabular-nums">
        <span className="text-muted-foreground">{callsLabel}</span>
        <span className="font-semibold text-foreground">{sharePercent.toFixed(1)}%</span>
      </span>
      <span className="block h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <span
          className={agentAnalyticsBarFillVariants({ tone })}
          style={{ width: `${sharePercent}%` }}
        />
      </span>
    </span>
  </td>
);

const AgentAnalyticsModelRow = ({
  model,
  toneIndex,
  selected,
  labels,
  formatValue,
  onSelectModel,
}: {
  model: AgentAnalyticsModelItem;
  toneIndex: number;
  selected: boolean;
  labels: AgentAnalyticsScreenLabels;
  formatValue?: (val: number) => string;
  onSelectModel: (model: AgentAnalyticsModelItem) => void;
}) => {
  const tone = resolveAgentAnalyticsTone(model.tone, toneIndex);
  const clampedShare = Math.min(100, Math.max(0, model.sharePercent));
  return (
    <tr
      data-slot="agent-analytics-model-row"
      data-selected={selected ? "true" : undefined}
      className={agentAnalyticsRowVariants({ selected })}
    >
      <AgentAnalyticsModelNameCell
        model={model}
        tone={tone}
        selected={selected}
        ariaLabel={labels.selectModelAriaLabel(model.name)}
        onSelectModel={onSelectModel}
      />
      <AgentAnalyticsShareCell
        callsLabel={labels.callsCountLabel(formatAgentAnalyticsCount(model.calls, formatValue))}
        sharePercent={clampedShare}
        tone={tone}
      />
      <td className="px-3 py-2.5 text-right font-mono text-xs font-semibold text-foreground tabular-nums">
        {formatAgentAnalyticsTokens(model.tokens, formatValue)}
      </td>
      <td className="px-3 py-2.5 text-right font-mono text-xs text-foreground tabular-nums">
        {formatAgentAnalyticsCost(model.costUsd)}
      </td>
      <td className="px-3 py-2.5 text-right font-mono text-xs text-muted-foreground tabular-nums">
        {model.lastRunAt}
      </td>
    </tr>
  );
};

const AgentAnalyticsTableHeaderBar = ({
  activeModelName,
  count,
  labels,
  onClearFilter,
}: {
  activeModelName: string | null;
  count: number;
  labels: AgentAnalyticsScreenLabels;
  onClearFilter: () => void;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/50 pb-2.5">
    <div className="flex flex-wrap items-center gap-2">
      <h2 className="m-0 text-[13px] font-semibold text-foreground">{labels.tableHeading}</h2>
      {activeModelName && (
        <span className="rounded-[5px] bg-secondary px-2 py-0.5 text-[11px] font-medium leading-none text-foreground">
          {labels.tableFilteredBadge(activeModelName)}
        </span>
      )}
    </div>
    <div className="flex items-center gap-2">
      {activeModelName && (
        <button type="button" onClick={onClearFilter} className={agentAnalyticsGhostBtnClass}>
          {labels.allModelsAction}
        </button>
      )}
      <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
        {labels.tableCountSummary(String(count))}
      </span>
    </div>
  </div>
);

const AgentAnalyticsTableHead = ({
  sortKey,
  sortDirection,
  labels,
  onSort,
}: {
  sortKey: AgentAnalyticsModelSortKey;
  sortDirection: AgentAnalyticsSortDirection;
  labels: AgentAnalyticsScreenLabels;
  onSort: (key: AgentAnalyticsModelSortKey) => void;
}) => {
  const columns: { key: AgentAnalyticsModelSortKey; label: string }[] = [
    { key: "sharePercent", label: labels.colShare },
    { key: "tokens", label: labels.colTokens },
    { key: "costUsd", label: labels.colCost },
    { key: "lastRunAt", label: labels.colLastRun },
  ];
  return (
    <thead>
      <tr className="border-b border-border/60 bg-secondary/35">
        <th scope="col" className="px-3 py-2 text-[11px] font-medium text-muted-foreground">
          {labels.colModel}
        </th>
        {columns.map((col) => (
          <AgentAnalyticsSortHeader
            key={col.key}
            colKey={col.key}
            label={col.label}
            activeKey={sortKey}
            direction={sortDirection}
            onSort={onSort}
          />
        ))}
      </tr>
    </thead>
  );
};

export interface AgentAnalyticsModelsTableProps {
  models: readonly AgentAnalyticsModelItem[];
  toneIndexById: ReadonlyMap<string, number>;
  activeModelName: string | null;
  selectedModelId: string;
  sortKey: AgentAnalyticsModelSortKey;
  sortDirection: AgentAnalyticsSortDirection;
  labels: AgentAnalyticsScreenLabels;
  formatValue?: (val: number) => string;
  onSort: (key: AgentAnalyticsModelSortKey) => void;
  onSelectModel: (model: AgentAnalyticsModelItem) => void;
  onClearFilter: () => void;
}

export const AgentAnalyticsModelsTable = (props: AgentAnalyticsModelsTableProps) => (
  <section data-slot="agent-analytics-table" className={agentAnalyticsCardClass}>
    <AgentAnalyticsTableHeaderBar
      activeModelName={props.activeModelName}
      count={props.models.length}
      labels={props.labels}
      onClearFilter={props.onClearFilter}
    />
    {props.models.length === 0 ? (
      <p className="m-0 rounded-lg bg-secondary/45 p-4 text-xs text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)]">
        {props.labels.tableEmptyHint}
      </p>
    ) : (
      <div
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className="overflow-x-auto rounded-lg bg-card shadow-[0_0_0_0.5px_var(--ui-border)] outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <table className="w-full min-w-[600px] border-collapse text-left">
          <AgentAnalyticsTableHead
            sortKey={props.sortKey}
            sortDirection={props.sortDirection}
            labels={props.labels}
            onSort={props.onSort}
          />
          <tbody>
            {props.models.map((model, index) => (
              <AgentAnalyticsModelRow
                key={model.id}
                model={model}
                toneIndex={props.toneIndexById.get(model.id) ?? index}
                selected={model.id === props.selectedModelId}
                labels={props.labels}
                formatValue={props.formatValue}
                onSelectModel={props.onSelectModel}
              />
            ))}
          </tbody>
        </table>
      </div>
    )}
  </section>
);
