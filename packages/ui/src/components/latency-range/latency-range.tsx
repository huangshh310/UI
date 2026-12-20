"use client";

/**
 * LatencyRange：按时段展示 p50 至 p95 延迟范围的卡片。数据由使用者提供（data，可经 adapter 转换），
 * 组件负责渲染当前读数、超标提示、可键盘查看的范围图，以及加载 / 空 / 错误状态与行动按钮回调。
 */
import { cn } from "@matt-ui/utils";
import { Activity, ArrowRight } from "lucide-react";
import { useMemo } from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import { LatencyChart } from "./latency-range.chart.js";
import {
  DEFAULT_LATENCY_RANGE_LABELS,
  latencyInterval,
  latencyMs,
  latencySeries,
} from "./latency-range.model.js";
import type {
  LatencyRangeItem,
  LatencyRangeLabels,
  LatencyRangeProps,
} from "./latency-range.types.js";
import { latencyRangeVariants } from "./latency-range.variants.js";

interface LatencyPanelProps {
  series: LatencyRangeItem[];
  ceiling: number;
  target: number;
  title: string;
  labels: LatencyRangeLabels;
  formatValue?: (ms: number) => string;
}

function LatencyPanel({ series, ceiling, target, title, labels, formatValue }: LatencyPanelProps) {
  const latest = series.at(-1)!;
  const over = latest.p95 > target;
  return (
    <div className="col-span-full row-start-2 grid min-h-[150px] grid-cols-[42%_minmax(0,1fr)] rounded-xl bg-card text-card-foreground tabular-nums shadow-xs ring-1 ring-border @min-[400px]:grid-cols-[40%_minmax(0,1fr)]">
      <div className="flex min-w-0 flex-col items-start justify-center border-0 border-r border-solid border-border px-2.5 py-3 [overflow-wrap:anywhere] @min-[400px]:px-4.5">
        <span className="mb-2.5 max-w-full rounded-sm px-2 py-0.5 text-[11px] leading-4 font-medium ring-1 ring-border">
          {labels.current} <span className="text-muted-foreground">·</span>{" "}
          <span className="text-commit-release">{(formatValue ?? latencyMs)(latest.p95)}</span>
        </span>
        <div className="text-[15px] leading-6 font-medium tracking-tight @min-[400px]:text-lg">
          {latencyInterval(latest, formatValue)}
        </div>
        <div
          className={cn(
            "mt-0.5 text-xs leading-4",
            over ? "text-commit-release" : "text-muted-foreground",
          )}
        >
          {over ? labels.overTarget : labels.stable}
        </div>
      </div>
      <LatencyChart
        title={title}
        points={series}
        target={target}
        ceiling={ceiling}
        labels={labels}
        formatValue={formatValue}
      />
    </div>
  );
}

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeDivProps<TSource>(props: LatencyRangeProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    target: _target,
    title: _title,
    icon: _icon,
    onAction: _onAction,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

const LatencyHeader = ({ icon, title }: { icon: LatencyRangeProps["icon"]; title: string }) => (
  <div className="col-start-1 row-start-1 flex min-h-12 min-w-0 items-center gap-2.5 px-3">
    <span
      aria-hidden="true"
      className="grid size-7 shrink-0 place-items-center rounded-lg bg-card text-(--ui-ltrc-pink) shadow-xs ring-1 ring-border"
    >
      {icon ?? <Activity className="size-4" />}
    </span>
    <h2 className="m-0 truncate text-sm leading-5 font-medium" title={title}>
      {title}
    </h2>
  </div>
);

export function LatencyRange<TSource = LatencyRangeItem[]>(props: LatencyRangeProps<TSource>) {
  const { target, title = "延迟范围", icon, onAction, formatValue } = props;
  const data = useAdaptedData(props);
  const labels = useMemo(
    () => ({ ...DEFAULT_LATENCY_RANGE_LABELS, ...props.labels }),
    [props.labels],
  );
  const { series, ceiling } = useMemo(() => latencySeries(data ?? [], target), [data, target]);
  const status = resolveDataStatus(props.status, series.length === 0);

  return (
    <div
      data-slot="latency-range"
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={cn(latencyRangeVariants.frame, props.className)}
      {...nativeDivProps(props)}
    >
      <LatencyHeader icon={icon} title={title} />
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        className="col-span-full row-start-2 min-h-[150px] bg-card text-muted-foreground"
      >
        <LatencyPanel
          series={series}
          ceiling={ceiling}
          target={target}
          title={title}
          labels={labels}
          formatValue={formatValue}
        />
      </DataState>
      {onAction && (
        <button type="button" className={latencyRangeVariants.action} onClick={() => onAction()}>
          <span className="truncate">{labels.action}</span>
          <ArrowRight aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
        </button>
      )}
    </div>
  );
}
