"use client";

/**
 * StatsOverviewBlock：多维度业务 KPI 指标概览区块。数据由使用者提供（data，可经 adapter 转换），
 * 组件负责渲染 NumberFlow 滚动数字、面积微图、周期切换与加载 / 空 / 错误状态。
 */
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { useId, useMemo, useState } from "react";
import { DEFAULT_STATS_OVERVIEW_LABELS } from "./stats-overview-block.model.js";
import { MetricCard, PeriodSwitcher } from "./stats-overview-block.parts.js";
import type {
  StatsOverviewBlockBaseProps,
  StatsOverviewBlockLabels,
  StatsOverviewBlockProps,
  StatsOverviewColumns,
  StatsOverviewData,
  StatsOverviewVariant,
} from "./stats-overview-block.types.js";
import { STATS_GRID_CLASS, STATS_WRAPPER_CLASS } from "./stats-overview-block.variants.js";

function nativeSectionProps<TSource>(props: StatsOverviewBlockProps<TSource>) {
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
    description: _description,
    periods: _periods,
    period: _period,
    defaultPeriod: _defaultPeriod,
    onPeriodChange: _onPeriodChange,
    variant: _variant,
    columns: _columns,
    compact: _compact,
    formatValue: _formatValue,
    labels: _labels,
    onMetricSelect: _onMetricSelect,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function usePeriodState({
  periods,
  period,
  defaultPeriod,
  onPeriodChange,
}: Pick<StatsOverviewBlockBaseProps, "periods" | "period" | "defaultPeriod" | "onPeriodChange">) {
  const [innerPeriod, setInnerPeriod] = useState(defaultPeriod ?? periods?.[0]?.id ?? "");
  const activePeriod = period ?? innerPeriod;
  const selectPeriod = (next: string) => {
    if (period === undefined) setInnerPeriod(next);
    onPeriodChange?.(next);
  };
  return { activePeriod, selectPeriod };
}

function StatsHeader({
  props,
  titleId,
  labels,
  activePeriod,
  onSelectPeriod,
}: {
  props: StatsOverviewBlockBaseProps;
  titleId: string;
  labels: StatsOverviewBlockLabels;
  activePeriod: string;
  onSelectPeriod: (next: string) => void;
}) {
  return (
    <div
      data-slot="stats-overview-header"
      className="flex flex-wrap items-center justify-between gap-3"
    >
      <div className="min-w-0">
        <p id={titleId} className="m-0 text-base font-semibold tracking-tight text-foreground">
          {props.title ?? labels.defaultTitle}
        </p>
        {props.description && (
          <p className="m-0 mt-0.5 text-xs text-muted-foreground">{props.description}</p>
        )}
      </div>
      {props.periods && props.periods.length > 0 && (
        <PeriodSwitcher
          periods={props.periods}
          period={activePeriod}
          groupLabel={labels.periodGroup}
          onSelect={onSelectPeriod}
        />
      )}
    </div>
  );
}

function StatsMetricsGrid({
  data,
  compareLabel,
  variant,
  columns,
  compact,
  formatValue,
  onMetricSelect,
}: {
  data: StatsOverviewData;
  compareLabel: string;
  variant: StatsOverviewVariant;
  columns: StatsOverviewColumns;
  compact: boolean;
  formatValue: StatsOverviewBlockBaseProps["formatValue"];
  onMetricSelect: StatsOverviewBlockBaseProps["onMetricSelect"];
}) {
  return (
    <div
      data-slot="stats-overview-grid"
      className={cn("grid", STATS_GRID_CLASS[columns], STATS_WRAPPER_CLASS[variant])}
    >
      {data.metrics.map((item) => (
        <MetricCard
          key={item.id}
          item={item}
          compareLabel={compareLabel}
          variant={variant}
          compact={compact}
          formatValue={formatValue}
          onSelect={onMetricSelect}
        />
      ))}
    </div>
  );
}

function resolveCompareLabel(
  adapted: StatsOverviewData | undefined,
  props: StatsOverviewBlockBaseProps,
  activePeriod: string,
  fallback: string,
) {
  if (adapted?.compareLabel) return adapted.compareLabel;
  const periodMatch = props.periods?.find((p) => p.id === activePeriod);
  return periodMatch?.compareLabel ?? fallback;
}

function StatsDataRegion({
  props,
  adapted,
  status,
  labels,
  compareLabel,
  variant,
}: {
  props: StatsOverviewBlockBaseProps;
  adapted: StatsOverviewData | undefined;
  status: ReturnType<typeof resolveDataStatus>;
  labels: StatsOverviewBlockLabels;
  compareLabel: string;
  variant: StatsOverviewVariant;
}) {
  return (
    <DataState
      status={status}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={labels}
      skeletonRows={4}
    >
      {adapted && (
        <StatsMetricsGrid
          data={adapted}
          compareLabel={compareLabel}
          variant={variant}
          columns={props.columns ?? 4}
          compact={props.compact ?? false}
          formatValue={props.formatValue}
          onMetricSelect={props.onMetricSelect}
        />
      )}
    </DataState>
  );
}

export function StatsOverviewBlock<TSource = StatsOverviewData>(
  props: StatsOverviewBlockProps<TSource>,
) {
  const adapted = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !adapted || adapted.metrics.length === 0);
  const titleId = useId();
  const labels = useMemo(
    () => ({ ...DEFAULT_STATS_OVERVIEW_LABELS, ...props.labels }),
    [props.labels],
  );
  const { activePeriod, selectPeriod } = usePeriodState(props);
  const variant = props.variant ?? "cards";
  const compareLabel = resolveCompareLabel(adapted, props, activePeriod, labels.defaultCompare);

  return (
    <article
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      data-slot="stats-overview-block"
      data-variant={variant}
      data-status={status}
      className={cn("@container flex w-full flex-col gap-4", props.className)}
      {...nativeSectionProps(props)}
    >
      <StatsHeader
        props={props}
        titleId={titleId}
        labels={labels}
        activePeriod={activePeriod}
        onSelectPeriod={selectPeriod}
      />
      <StatsDataRegion
        props={props}
        adapted={adapted}
        status={status}
        labels={labels}
        compareLabel={compareLabel}
        variant={variant}
      />
    </article>
  );
}
