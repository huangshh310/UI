"use client";

/**
 * AgentStepInspectorScreen 左侧纯白细线步骤列表：筛选条、极细分隔条目与信号蓝选中指示线。
 */
import { AlertTriangle, CheckCircle2, ListTree } from "lucide-react";
import { formatStepNumber } from "./agent-step-inspector-screen.a-model.js";
import type {
  AgentStepInspectorLabels,
  AgentStepItem,
  AgentStepItemFilter,
} from "./agent-step-inspector-screen.types.js";
import {
  agentStepFilterChipVariants,
  agentStepItemCardVariants,
  agentStepItemStatusBadgeVariants,
  agentStepScrollAreaClass,
} from "./agent-step-inspector-screen.variants.js";

interface StepItemRowProps {
  item: AgentStepItem;
  selected: boolean;
  isRetried: boolean;
  labels: AgentStepInspectorLabels;
  formatValue?: (value: number) => string;
  onSelectItem: (itemId: string) => void;
}

const resolveStepItemStatusText = (
  status: "passed" | "failed" | "retried",
  labels: AgentStepInspectorLabels,
): string => {
  if (status === "retried") return labels.itemRetried;
  return status === "passed" ? labels.itemPassed : labels.itemFailed;
};

const StepItemRow = (props: StepItemRowProps) => {
  const { item, selected, isRetried, labels, formatValue, onSelectItem } = props;
  const effectiveStatus = isRetried ? "retried" : item.status;
  return (
    <button
      type="button"
      aria-pressed={selected}
      data-slot="agent-step-item-card"
      data-item-id={item.id}
      data-status={effectiveStatus}
      data-selected={selected ? "true" : "false"}
      onClick={() => onSelectItem(item.id)}
      className={`${agentStepItemCardVariants({ status: effectiveStatus, selected })} cursor-pointer appearance-none outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring`}
    >
      {selected && (
        <span
          aria-hidden="true"
          data-slot="agent-step-selected-indicator"
          className="pointer-events-none absolute inset-y-0 left-0 w-0.5 bg-signal"
        />
      )}
      <span className="flex w-full min-w-0 items-center justify-between gap-2">
        <span className="flex min-w-0 items-center gap-1.5">
          {effectiveStatus === "failed" ? (
            <AlertTriangle className="size-3.5 shrink-0 text-destructive" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="size-3.5 shrink-0 text-success" aria-hidden="true" />
          )}
          <span className="truncate text-xs font-medium text-foreground">{item.label}</span>
        </span>
        <span className={agentStepItemStatusBadgeVariants({ status: effectiveStatus })}>
          {resolveStepItemStatusText(effectiveStatus, labels)}
        </span>
      </span>
      <span className="flex w-full items-center justify-between gap-2 pl-5 font-mono text-[10.5px] text-muted-foreground tabular-nums">
        <span className="truncate">
          {item.id}
          {effectiveStatus === "failed" && item.errorCode ? ` · ${item.errorCode}` : ""}
        </span>
        <span className="shrink-0">
          {labels.durationLabel(formatStepNumber(item.durationMs, formatValue))}
        </span>
      </span>
    </button>
  );
};

export interface StepItemsPaneProps {
  regionLabel: string;
  items: readonly AgentStepItem[];
  totalCount: number;
  passedCount: number;
  failedCount: number;
  filter: AgentStepItemFilter;
  selectedItemId: string | null;
  retriedIds: ReadonlySet<string>;
  labels: AgentStepInspectorLabels;
  formatValue?: (value: number) => string;
  onFilterChange: (filter: AgentStepItemFilter) => void;
  onSelectItem: (itemId: string) => void;
}

const StepItemsToolbar = (
  props: Pick<
    StepItemsPaneProps,
    | "totalCount"
    | "passedCount"
    | "failedCount"
    | "filter"
    | "labels"
    | "formatValue"
    | "onFilterChange"
  >,
) => (
  <div className="flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-3.5 py-1.5">
    <div className="flex items-center gap-1.5">
      <ListTree className="size-3.5 text-muted-foreground" aria-hidden="true" />
      <h2 className="m-0 text-xs font-semibold text-foreground">{props.labels.itemsHeading}</h2>
    </div>
    <fieldset className="m-0 flex flex-wrap items-center gap-1 border-0 p-0">
      <legend className="sr-only">{props.labels.filterLegend}</legend>
      <button
        type="button"
        aria-pressed={props.filter === "all"}
        onClick={() => props.onFilterChange("all")}
        className={agentStepFilterChipVariants({ active: props.filter === "all" })}
      >
        {props.labels.filterAll} ({formatStepNumber(props.totalCount, props.formatValue)})
      </button>
      <button
        type="button"
        aria-pressed={props.filter === "passed"}
        onClick={() => props.onFilterChange("passed")}
        className={agentStepFilterChipVariants({ active: props.filter === "passed" })}
      >
        {props.labels.filterPassed} ({formatStepNumber(props.passedCount, props.formatValue)})
      </button>
      <button
        type="button"
        aria-pressed={props.filter === "failed"}
        onClick={() => props.onFilterChange("failed")}
        className={agentStepFilterChipVariants({ active: props.filter === "failed" })}
      >
        {props.labels.filterFailed} ({formatStepNumber(props.failedCount, props.formatValue)})
      </button>
    </fieldset>
  </div>
);

export const StepItemsPane = (props: StepItemsPaneProps) => (
  <section
    aria-label={props.regionLabel}
    data-slot="agent-step-items-pane"
    className="flex min-h-0 flex-col border-b border-border/60 bg-card @[760px]:w-[320px] @[760px]:shrink-0 @[760px]:border-r @[760px]:border-b-0 @[1024px]:w-[356px]"
  >
    <StepItemsToolbar
      totalCount={props.totalCount}
      passedCount={props.passedCount}
      failedCount={props.failedCount}
      filter={props.filter}
      labels={props.labels}
      formatValue={props.formatValue}
      onFilterChange={props.onFilterChange}
    />
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={`${agentStepScrollAreaClass} flex flex-col bg-card`}
    >
      {props.items.length === 0 ? (
        <p className="m-0 px-4 py-8 text-center text-xs text-muted-foreground">
          {props.labels.emptyItemsHint}
        </p>
      ) : (
        props.items.map((item) => (
          <StepItemRow
            key={item.id}
            item={item}
            selected={props.selectedItemId === item.id}
            isRetried={props.retriedIds.has(item.id)}
            labels={props.labels}
            formatValue={props.formatValue}
            onSelectItem={props.onSelectItem}
          />
        ))
      )}
    </div>
  </section>
);
