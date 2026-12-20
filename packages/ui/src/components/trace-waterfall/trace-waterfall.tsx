"use client";

/**
 * TraceWaterfall：用时间轴条带展示一次智能体运行里 LLM、工具与子代理各自花了多久、花了多少钱。
 * 数据由使用者提供（data，可经 adapter 从自有追踪结构转换）；顶部汇总耗时、成本、Token 与调用数，
 * 时间刻度网格贯穿条形区，运行中条带带高光尾迹，live 模式下内部时钟推进 now 线右移；
 * 子代理子树可折叠，每行可展开查看详情，最慢调用带标记；数据区域支持加载 / 空 / 错误状态。
 */
import { cn } from "@matt-ui/utils";
import { useId, useMemo } from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import { DEFAULT_TRACE_WATERFALL_LABELS, type TraceView } from "./trace-waterfall.model.js";
import { TraceBody, TraceHeader } from "./trace-waterfall.parts.js";
import type { TraceWaterfallData, TraceWaterfallProps } from "./trace-waterfall.types.js";
import { formatTraceCost, formatTraceDuration, summarizeTrace } from "./trace-waterfall.utils.js";

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeSectionProps<TSource>(props: TraceWaterfallProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    now: _now,
    live: _live,
    startedAt: _startedAt,
    openId: _openId,
    defaultOpenId: _defaultOpenId,
    onOpenChange: _onOpenChange,
    markSlowest: _markSlowest,
    minRange: _minRange,
    formatCost: _formatCost,
    formatDuration: _formatDuration,
    title: _title,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function TraceWaterfallBody<TSource>({
  props,
  status,
  data,
  summary,
  view,
  live,
}: {
  props: TraceWaterfallProps<TSource>;
  status: ReturnType<typeof resolveDataStatus>;
  data: TraceWaterfallData | undefined;
  summary: ReturnType<typeof summarizeTrace> | undefined;
  view: TraceView;
  live: boolean;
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
      skeletonRows={5}
    >
      {data && summary && (
        <TraceBody
          root={data}
          summary={summary}
          view={view}
          now={props.now}
          live={live}
          startedAt={props.startedAt}
          openId={props.openId}
          defaultOpenId={props.defaultOpenId}
          onOpenChange={props.onOpenChange}
          markSlowest={props.markSlowest}
          minRange={props.minRange}
        />
      )}
    </DataState>
  );
}

export function TraceWaterfall<TSource = TraceWaterfallData>(props: TraceWaterfallProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, data === undefined);
  const titleId = useId();
  const { labels, formatCost, formatDuration } = props;
  const view = useMemo<TraceView>(
    () => ({
      labels: { ...DEFAULT_TRACE_WATERFALL_LABELS, ...labels },
      formatCost: formatCost ?? formatTraceCost,
      formatDuration: formatDuration ?? formatTraceDuration,
    }),
    [labels, formatCost, formatDuration],
  );
  const summary = useMemo(() => (data ? summarizeTrace(data) : undefined), [data]);
  const live = props.live ?? false;

  return (
    <article
      data-slot="trace-waterfall"
      data-status={status}
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      className={cn(
        "@container flex w-full flex-col gap-2.5 rounded-2xl border border-solid border-border/75 bg-card p-3 font-sans text-foreground shadow-sm dark:border-white/10",
        props.className,
      )}
      {...nativeSectionProps(props)}
    >
      <TraceHeader
        title={props.title ?? view.labels.title}
        titleId={titleId}
        summary={status === "success" ? summary : undefined}
        live={live}
        view={view}
      />
      <TraceWaterfallBody
        props={props}
        status={status}
        data={data}
        summary={summary}
        view={view}
        live={live}
      />
    </article>
  );
}
