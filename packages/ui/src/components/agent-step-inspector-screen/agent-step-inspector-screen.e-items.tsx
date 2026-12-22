"use client";

/**
 * AgentStepInspectorScreen 中段逐条处理详情：转换结果、失败原因、追问原因与单条重跑修复。
 */
import { AlertTriangle, CheckCircle2, HelpCircle, ListTree, RotateCw } from "lucide-react";
import { formatStepNumber } from "./agent-step-inspector-screen.a-model.js";
import { StepWhyPanel } from "./agent-step-inspector-screen.d-why.js";
import type {
  AgentStepInspectorLabels,
  AgentStepItem,
  AgentStepItemFilter,
} from "./agent-step-inspector-screen.types.js";
import {
  agentStepFilterChipVariants,
  agentStepItemCardVariants,
  agentStepItemStatusBadgeVariants,
  agentStepPrimaryButtonClass,
  agentStepScrollAreaClass,
  agentStepSecondaryButtonClass,
} from "./agent-step-inspector-screen.variants.js";

interface StepItemCardProps {
  item: AgentStepItem;
  isRetried: boolean;
  isWhyOpen: boolean;
  labels: AgentStepInspectorLabels;
  formatValue?: (value: number) => string;
  onAskWhy: (item: AgentStepItem) => void;
  onRerunItem: (item: AgentStepItem) => void;
}

const StepItemHeader = ({
  item,
  effectiveStatus,
  labels,
  formatValue,
}: {
  item: AgentStepItem;
  effectiveStatus: "passed" | "failed" | "retried";
  labels: AgentStepInspectorLabels;
  formatValue?: (value: number) => string;
}) => {
  const statusText =
    effectiveStatus === "retried"
      ? labels.itemRetried
      : effectiveStatus === "passed"
        ? labels.itemPassed
        : labels.itemFailed;
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex min-w-0 items-center gap-2">
        {effectiveStatus === "failed" ? (
          <AlertTriangle className="size-3.5 shrink-0 text-destructive" aria-hidden="true" />
        ) : (
          <CheckCircle2 className="size-3.5 shrink-0 text-success" aria-hidden="true" />
        )}
        <span className="truncate text-xs font-semibold text-foreground">{item.label}</span>
        <span className={agentStepItemStatusBadgeVariants({ status: effectiveStatus })}>
          {statusText}
        </span>
      </div>
      <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
        {labels.durationLabel(formatStepNumber(item.durationMs, formatValue))}
      </span>
    </div>
  );
};

const StepItemTransformGrid = ({ item, labels }: Pick<StepItemCardProps, "item" | "labels">) => (
  <div className="grid grid-cols-1 gap-2 @[520px]:grid-cols-2">
    <div className="rounded-lg border border-border bg-background p-2">
      <p className="m-0 text-[10px] font-medium text-muted-foreground">
        {labels.inputSnippetLabel}
      </p>
      <p className="mt-1 mb-0 break-words font-mono text-[11px] text-foreground">
        {item.inputPreview}
      </p>
    </div>
    <div className="rounded-lg border border-border bg-background p-2">
      <p className="m-0 text-[10px] font-medium text-muted-foreground">
        {labels.transformedOutputLabel}
      </p>
      <p className="mt-1 mb-0 break-words font-mono text-[11px] text-foreground">
        {item.transformedOutput}
      </p>
    </div>
  </div>
);

const StepItemFailureActions = ({
  item,
  isRetried,
  isWhyOpen,
  labels,
  onAskWhy,
  onRerunItem,
}: Pick<
  StepItemCardProps,
  "item" | "isRetried" | "isWhyOpen" | "labels" | "onAskWhy" | "onRerunItem"
>) => (
  <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
    <button
      type="button"
      aria-expanded={isWhyOpen}
      data-slot="agent-step-ask-why"
      onClick={() => onAskWhy(item)}
      className={agentStepSecondaryButtonClass}
    >
      <HelpCircle className="size-3.5" aria-hidden="true" />
      <span>{isWhyOpen ? labels.hideWhyAction : labels.askWhyAction}</span>
    </button>
    <button
      type="button"
      data-slot="agent-step-rerun-item"
      onClick={() => onRerunItem(item)}
      className={agentStepPrimaryButtonClass}
    >
      <RotateCw className="size-3.5" aria-hidden="true" />
      <span>{isRetried ? labels.rerunDoneLabel : labels.rerunItemAction}</span>
    </button>
  </div>
);

const StepItemCard = (props: StepItemCardProps) => {
  const effectiveStatus = props.isRetried ? "retried" : props.item.status;
  const showErrorControls = props.item.status === "failed";
  return (
    <article
      data-slot="agent-step-item-card"
      data-item-id={props.item.id}
      data-status={effectiveStatus}
      className={agentStepItemCardVariants({ status: effectiveStatus })}
    >
      <StepItemHeader
        item={props.item}
        effectiveStatus={effectiveStatus}
        labels={props.labels}
        formatValue={props.formatValue}
      />
      <StepItemTransformGrid item={props.item} labels={props.labels} />
      {showErrorControls && props.item.errorReason && (
        <div className="rounded-lg border border-destructive bg-card px-2.5 py-2 text-xs">
          <span className="font-semibold text-destructive">
            {props.labels.errorReasonLabel}
            {props.item.errorCode ? ` (${props.item.errorCode})` : ""}：
          </span>
          <span className="text-foreground">{props.item.errorReason}</span>
        </div>
      )}
      {showErrorControls && (
        <StepItemFailureActions
          item={props.item}
          isRetried={props.isRetried}
          isWhyOpen={props.isWhyOpen}
          labels={props.labels}
          onAskWhy={props.onAskWhy}
          onRerunItem={props.onRerunItem}
        />
      )}
      {showErrorControls && props.isWhyOpen && (
        <StepWhyPanel item={props.item} labels={props.labels} />
      )}
    </article>
  );
};

export interface StepItemsPaneProps {
  regionLabel: string;
  items: readonly AgentStepItem[];
  totalCount: number;
  passedCount: number;
  failedCount: number;
  filter: AgentStepItemFilter;
  activeWhyItemId: string | null;
  retriedIds: ReadonlySet<string>;
  labels: AgentStepInspectorLabels;
  formatValue?: (value: number) => string;
  onFilterChange: (filter: AgentStepItemFilter) => void;
  onAskWhy: (item: AgentStepItem) => void;
  onRerunItem: (item: AgentStepItem) => void;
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
  <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border px-3.5 py-2.5">
    <div className="flex items-center gap-1.5">
      <ListTree className="size-3.5 text-info" aria-hidden="true" />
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
    className="flex min-h-0 flex-col bg-background"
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
      className={`${agentStepScrollAreaClass} flex flex-col gap-2.5 p-3.5`}
    >
      {props.items.length === 0 ? (
        <p className="m-0 rounded-xl border border-dashed border-border bg-card px-4 py-8 text-center text-xs text-muted-foreground">
          {props.labels.emptyItemsHint}
        </p>
      ) : (
        props.items.map((item) => (
          <StepItemCard
            key={item.id}
            item={item}
            isRetried={props.retriedIds.has(item.id)}
            isWhyOpen={props.activeWhyItemId === item.id}
            labels={props.labels}
            formatValue={props.formatValue}
            onAskWhy={props.onAskWhy}
            onRerunItem={props.onRerunItem}
          />
        ))
      )}
    </div>
  </section>
);
