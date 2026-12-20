"use client";

/**
 * ModelUsage：按模型厂商堆叠展示 Token、费用与请求数占比，悬停联动查看模型明细与任务分布。
 * 数据由使用者通过 data / adapter 提供，支持加载 / 空 / 错误状态与维度切换。
 */
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { useReducedMotion } from "motion/react";
import { useId, useMemo, useState } from "react";
import {
  aggregateTaskShares,
  buildCompanyBars,
  computeDeltaPercent,
  DEFAULT_MODEL_USAGE_LABELS,
  DEFAULT_USAGE_PALETTE,
  formatUsageMetric,
  type ModelUsageView,
} from "./model-usage.model.js";
import { UsageHeader, UsageStackedChart } from "./model-usage.parts.js";
import { DEFAULT_TASK_KINDS, UsageTasksGrid } from "./model-usage.tasks.js";
import type {
  ModelUsageBaseProps,
  ModelUsageData,
  ModelUsageProps,
  UsageMetric,
} from "./model-usage.types.js";
import { muRoot } from "./model-usage.variants.js";

const DEFAULT_METRICS: UsageMetric[] = ["tokens", "cost", "requests"];

function stripModelUsageProps<TSource>(props: ModelUsageProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    metrics: _m,
    defaultMetric: _dm,
    metric: _mt,
    onMetricChange: _om,
    title: _t,
    kinds: _k,
    palette: _pa,
    formatValue: _fv,
    labels: _l,
    surface: _sf,
    onCompanySelect: _cs,
    className: _c,
    ...rest
  } = props;
  return rest;
}

function useUsageView(props: ModelUsageBaseProps): ModelUsageView {
  const reducedMotion = Boolean(useReducedMotion());
  const labels = useMemo(
    () => ({ ...DEFAULT_MODEL_USAGE_LABELS, ...props.labels }),
    [props.labels],
  );
  return {
    labels,
    format: props.formatValue ?? formatUsageMetric,
    reducedMotion,
  };
}

function useUsageMetric(props: ModelUsageBaseProps, metrics: readonly UsageMetric[]) {
  const [innerMetric, setInnerMetric] = useState<UsageMetric>(
    props.defaultMetric ?? metrics[0] ?? "tokens",
  );
  const currentMetric = props.metric ?? innerMetric;
  const handleMetricChange = (next: UsageMetric) => {
    if (props.metric === undefined) setInnerMetric(next);
    props.onMetricChange?.(next);
  };
  return { currentMetric, handleMetricChange };
}

function ModelUsageContent({
  data,
  metric,
  kinds,
  palette,
  view,
  onCompanySelect,
}: {
  data: ModelUsageData;
  metric: UsageMetric;
  kinds: ModelUsageBaseProps["kinds"];
  palette: readonly string[];
  view: ModelUsageView;
  onCompanySelect?: ModelUsageBaseProps["onCompanySelect"];
}) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const mergedKinds = useMemo(() => ({ ...DEFAULT_TASK_KINDS, ...kinds }), [kinds]);
  const { bars, ceiling } = useMemo(
    () => buildCompanyBars(data.companies, metric, palette),
    [data.companies, metric, palette],
  );
  const tasks = useMemo(
    () => aggregateTaskShares(data.companies, metric, activeId, Object.keys(mergedKinds)),
    [data.companies, metric, activeId, mergedKinds],
  );
  const activeCompany = data.companies.find((c) => c.id === activeId) ?? null;

  return (
    <>
      <UsageStackedChart
        bars={bars}
        ceiling={ceiling}
        metric={metric}
        activeId={activeId}
        onActiveChange={setActiveId}
        onCompanySelect={onCompanySelect}
        view={view}
      />
      <UsageTasksGrid
        tasks={tasks}
        kinds={mergedKinds}
        activeCompanyName={activeCompany?.name ?? null}
        activeCompanyLogo={activeCompany?.logo}
        view={view}
      />
    </>
  );
}

function useUsageSummary(
  settled: ModelUsageData | undefined,
  metric: UsageMetric,
  palette: readonly string[],
) {
  return useMemo(() => {
    if (!settled) return { grandTotal: null, deltaPct: null };
    const summary = buildCompanyBars(settled.companies, metric, palette);
    return {
      grandTotal: summary.grandTotal,
      deltaPct: computeDeltaPercent(summary.grandTotal, settled.previous, metric),
    };
  }, [settled, metric, palette]);
}

function ModelUsageDataRegion({
  props,
  status,
  settled,
  metric,
  palette,
  view,
}: {
  props: ModelUsageBaseProps;
  status: ReturnType<typeof resolveDataStatus>;
  settled: ModelUsageData | undefined;
  metric: UsageMetric;
  palette: readonly string[];
  view: ModelUsageView;
}) {
  return (
    <DataState
      status={status}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={view.labels}
      skeletonRows={4}
    >
      {settled && (
        <ModelUsageContent
          data={settled}
          metric={metric}
          kinds={props.kinds}
          palette={palette}
          view={view}
          onCompanySelect={props.onCompanySelect}
        />
      )}
    </DataState>
  );
}

export function ModelUsage<TSource = ModelUsageData>(props: ModelUsageProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !data || data.companies.length === 0);
  const metrics = props.metrics ?? DEFAULT_METRICS;
  const palette = props.palette ?? DEFAULT_USAGE_PALETTE;
  const view = useUsageView(props);
  const { currentMetric, handleMetricChange } = useUsageMetric(props, metrics);
  const titleId = useId();
  const settled = status === "success" ? data : undefined;
  const { grandTotal, deltaPct } = useUsageSummary(settled, currentMetric, palette);

  return (
    <article
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      data-slot="model-usage"
      data-surface={props.surface ?? "clean"}
      data-status={status}
      className={cn(muRoot, props.className)}
      {...stripModelUsageProps(props)}
    >
      <UsageHeader
        titleId={titleId}
        title={props.title ?? view.labels.defaultTitle}
        grandTotal={grandTotal}
        metric={currentMetric}
        deltaPct={deltaPct}
        since={settled?.since}
        metrics={metrics}
        onMetricChange={handleMetricChange}
        layoutId={`mu-pill-${titleId}`}
        view={view}
      />
      <ModelUsageDataRegion
        props={props}
        status={status}
        settled={settled}
        metric={currentMetric}
        palette={palette}
        view={view}
      />
    </article>
  );
}
