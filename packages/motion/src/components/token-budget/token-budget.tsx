"use client";

import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { ArrowRight, Coins } from "lucide-react";
import { type ReactNode, useId, useMemo, useState } from "react";
import { BudgetBars, BudgetLegend } from "./token-budget.bars.js";
import {
  buildModelColorMap,
  computeAvg,
  computeChartScale,
  DEFAULT_TOKEN_BUDGET_LABELS,
  defaultFormatTokens,
} from "./token-budget.model.js";
import type {
  BudgetRun,
  TokenBudgetBaseProps,
  TokenBudgetData,
  TokenBudgetLabels,
  TokenBudgetProps,
} from "./token-budget.types.js";
import {
  tbActionBtn,
  tbBody,
  tbFrame,
  tbHeader,
  tbIconBadge,
  tbRoot,
} from "./token-budget.variants.js";

function SummaryStrip(props: {
  avg: number;
  limit: number;
  overCount: number;
  format: (n: number) => string;
  labels: TokenBudgetLabels;
}) {
  const { avg, limit, overCount, format, labels } = props;
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-baseline gap-1.5">
        <span className="text-[1.35rem] leading-none font-semibold tracking-tight text-card-foreground tabular-nums">
          {format(avg)}
        </span>
        <span className="text-xs text-muted-foreground">{labels.avgUnit}</span>
      </div>
      <div className="hidden flex-1 items-center gap-2 @min-[24rem]/tb:flex">
        <span aria-hidden="true" className="h-px flex-1 bg-border/80" />
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-card px-2 py-0.5 text-[10.5px] font-medium tracking-wide ring-1 ring-border">
          <span className="text-muted-foreground">{labels.limitTag}</span>
          <span aria-hidden="true" className="text-muted-foreground">
            ·
          </span>
          <span className="text-commit-release tabular-nums">{format(limit).toUpperCase()}</span>
        </span>
        <span aria-hidden="true" className="h-px flex-1 bg-border/80" />
      </div>
      <span
        className={cn(
          "text-xs font-medium tabular-nums",
          overCount > 0 ? "text-commit-release" : "text-muted-foreground",
        )}
      >
        {overCount > 0 ? labels.overCount(overCount) : labels.withinBudget}
      </span>
    </div>
  );
}

function SelectedRunNotice(props: {
  run: BudgetRun;
  index: number;
  limit: number;
  modelName: string;
  format: (n: number) => string;
  labels: TokenBudgetLabels;
}) {
  const over = props.run.tokens > props.limit;
  return (
    <div
      data-slot="token-budget-detail"
      aria-live="polite"
      className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-muted/65 px-2.5 py-1.5 text-xs ring-1 ring-border/70"
    >
      <span className="font-medium text-card-foreground">
        {props.run.label ?? props.labels.runFallback(props.index)}
        <span className="ml-1.5 font-normal text-muted-foreground">· {props.modelName}</span>
      </span>
      <span
        className={cn(
          "font-semibold tabular-nums",
          over ? "text-commit-release" : "text-card-foreground",
        )}
      >
        {props.format(props.run.tokens)}
        {over ? props.labels.overBy(props.format(props.run.tokens - props.limit)) : ""}
      </span>
    </div>
  );
}

function BudgetHeader(props: {
  titleId: string;
  title: ReactNode;
  icon?: ReactNode;
  actionLabel: string;
  onAction?: () => void;
}) {
  return (
    <div data-slot="token-budget-header" className={tbHeader}>
      <div className="flex min-w-0 items-center gap-2">
        <span aria-hidden="true" className={tbIconBadge}>
          {props.icon ?? <Coins size={13} />}
        </span>
        <span
          id={props.titleId}
          className="truncate text-[13.5px] leading-5 font-semibold text-card-foreground"
        >
          {props.title}
        </span>
      </div>
      {props.onAction && (
        <button type="button" onClick={props.onAction} className={tbActionBtn}>
          <span>{props.actionLabel}</span>
          <ArrowRight size={12} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

function stripBudgetProps<TSource>(raw: TokenBudgetProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    icon: _icon,
    surface: _surface,
    palette: _palette,
    selectedRunId: _selectedRunId,
    defaultSelectedRunId: _defaultSelectedRunId,
    onSelectedRunIdChange: _onSelectedRunIdChange,
    onAction: _onAction,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...rest
  } = raw;
  return rest;
}

function useSelectedRun(props: TokenBudgetBaseProps, runs: readonly BudgetRun[]) {
  const [innerId, setInnerId] = useState<string | null>(props.defaultSelectedRunId ?? null);
  const selectedId = props.selectedRunId !== undefined ? props.selectedRunId : innerId;
  const selectedIdx = useMemo(() => {
    if (!selectedId) return null;
    const idx = runs.findIndex((r) => r.id === selectedId);
    return idx >= 0 ? idx : null;
  }, [runs, selectedId]);

  const selectIdx = (idx: number | null) => {
    const run = idx !== null ? (runs[idx] ?? null) : null;
    const nextId = run ? run.id : null;
    if (props.selectedRunId === undefined) setInnerId(nextId);
    props.onSelectedRunIdChange?.(nextId, run);
  };

  return { selectedIdx, selectIdx };
}

function useBudgetDerived(data: TokenBudgetData, palette: readonly string[] | undefined) {
  const colorMap = useMemo(() => buildModelColorMap(data.models, palette), [data.models, palette]);
  const modelNames = useMemo(() => new Map(data.models.map((m) => [m.id, m.name])), [data.models]);
  const overCount = useMemo(
    () => data.runs.filter((r) => r.tokens > data.limit).length,
    [data.runs, data.limit],
  );
  const maxScale = useMemo(() => computeChartScale(data.runs, data.limit), [data.runs, data.limit]);
  return { colorMap, modelNames, overCount, maxScale };
}

function BudgetBodyContent({
  data,
  props,
  labels,
}: {
  data: TokenBudgetData;
  props: TokenBudgetBaseProps;
  labels: TokenBudgetLabels;
}) {
  const { selectedIdx, selectIdx } = useSelectedRun(props, data.runs);
  const format = props.formatValue ?? defaultFormatTokens;
  const { colorMap, modelNames, overCount, maxScale } = useBudgetDerived(data, props.palette);
  const activeRun = selectedIdx !== null ? data.runs[selectedIdx] : undefined;

  return (
    <>
      <SummaryStrip
        avg={computeAvg(data.runs)}
        format={format}
        limit={data.limit}
        overCount={overCount}
        labels={labels}
      />
      <BudgetBars
        colorMap={colorMap}
        format={format}
        labels={labels}
        limit={data.limit}
        maxScale={maxScale}
        modelNames={modelNames}
        onSelect={selectIdx}
        runs={data.runs}
        selectedIdx={selectedIdx}
      />
      {activeRun && selectedIdx !== null && (
        <SelectedRunNotice
          format={format}
          index={selectedIdx}
          labels={labels}
          limit={data.limit}
          modelName={(activeRun.model && modelNames.get(activeRun.model)) ?? labels.unknownModel}
          run={activeRun}
        />
      )}
      <BudgetLegend colorMap={colorMap} labels={labels} models={data.models} />
    </>
  );
}

export function TokenBudget<TSource = TokenBudgetData>(raw: TokenBudgetProps<TSource>) {
  const adapted = useAdaptedData(raw);
  const isEmpty = !adapted || adapted.runs.length === 0;
  const status = resolveDataStatus(raw.status, isEmpty);
  const titleId = useId();
  const labels = useMemo(() => ({ ...DEFAULT_TOKEN_BUDGET_LABELS, ...raw.labels }), [raw.labels]);

  return (
    <article
      {...stripBudgetProps(raw)}
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      data-slot="token-budget"
      data-surface={raw.surface ?? "clean"}
      data-status={status}
      className={cn(tbRoot, raw.className)}
    >
      <div data-slot="token-budget-frame" className={tbFrame}>
        <BudgetHeader
          titleId={titleId}
          actionLabel={labels.action}
          icon={raw.icon}
          onAction={raw.onAction}
          title={raw.title ?? labels.defaultTitle}
        />
        <div data-slot="token-budget-body" className={tbBody}>
          <DataState
            status={status}
            error={raw.error}
            onRetry={raw.onRetry}
            loadingState={raw.loadingState}
            emptyState={raw.emptyState}
            errorState={raw.errorState}
            labels={labels}
            skeletonRows={3}
          >
            {adapted && <BudgetBodyContent data={adapted} props={raw} labels={labels} />}
          </DataState>
        </div>
      </div>
    </article>
  );
}
