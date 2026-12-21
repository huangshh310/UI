"use client";

/**
 * RunTrace：智能体运行瀑布图（Story / Steps 双视角、纹理聚合耗时分布条、多段重试与子代理轨道、悬浮人工审批卡片）。
 * 数据由使用者通过 data 或 data + adapter 传入，支持加载 / 空 / 错误状态与事件回调。
 */
import { cn } from "@matt-ui/utils";
import { useCallback, useMemo, useState } from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import {
  buildRunTraceModel,
  DEFAULT_RUN_TRACE_LABELS,
  formatRunCost,
  formatRunDuration,
  formatRunTokens,
} from "./run-trace.model.js";
import { RunTraceHeader, RunTraceHeadline, RunTraceSummaryBar } from "./run-trace.summary.js";
import { RunTraceApprovalCard, RunTraceTracks } from "./run-trace.tracks.js";
import type {
  RunTraceBaseProps,
  RunTraceData,
  RunTraceProps,
  RunTraceView,
} from "./run-trace.types.js";
import { rtrRoot } from "./run-trace.variants.js";

function nativeArticleProps<TSource>(props: RunTraceProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    rows: _rows,
    flush: _flush,
    nameWidth: _nameWidth,
    view: _view,
    defaultView: _defaultView,
    waitingLabel: _waitingLabel,
    currency: _currency,
    onViewChange: _onViewChange,
    onApprove: _onApprove,
    onDeny: _onDeny,
    formatDuration: _formatDuration,
    formatCost: _formatCost,
    formatTokens: _formatTokens,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useRunTraceView(props: RunTraceBaseProps) {
  const [uncontrolled, setUncontrolled] = useState<RunTraceView>(props.defaultView ?? "story");
  const view = props.view ?? uncontrolled;
  const onViewChange = props.onViewChange;
  const isControlled = props.view !== undefined;

  const setView = useCallback(
    (next: RunTraceView) => {
      if (!isControlled) setUncontrolled(next);
      onViewChange?.(next);
    },
    [isControlled, onViewChange],
  );
  return { view, setView };
}

interface RunTraceContentProps {
  data: RunTraceData;
  props: RunTraceBaseProps;
  view: RunTraceView;
  onViewChange: (next: RunTraceView) => void;
  labels: typeof DEFAULT_RUN_TRACE_LABELS;
}

function RunTraceContent({ data, props, view, onViewChange, labels }: RunTraceContentProps) {
  const model = useMemo(() => buildRunTraceModel(data, view), [data, view]);
  const currency = props.currency ?? data.currency ?? "USD";
  const waitingLabel = props.waitingLabel ?? labels.waiting;
  const formatDuration = props.formatDuration ?? formatRunDuration;
  const formatCost = props.formatCost ?? formatRunCost;
  const formatTokens = props.formatTokens ?? formatRunTokens;
  const shared = { waitingLabel, labels, formatDuration };

  return (
    <>
      <RunTraceHeader
        data={data}
        model={model}
        view={view}
        currency={currency}
        labels={labels}
        formatCost={formatCost}
        formatTokens={formatTokens}
        onViewChange={onViewChange}
      />
      <RunTraceHeadline data={data} model={model} {...shared} />
      <RunTraceSummaryBar totals={model.totals} totalMs={model.totalMs} {...shared} />
      <RunTraceTracks
        spans={model.visibleSpans}
        view={view}
        totalMs={model.totalMs}
        playheadMs={model.playheadMs}
        rows={props.rows ?? 10}
        nameWidth={props.nameWidth}
        currency={currency}
        labels={labels}
        formatDuration={formatDuration}
        formatCost={formatCost}
      />
      {model.approvalSpan && (
        <RunTraceApprovalCard
          span={model.approvalSpan}
          labels={labels}
          onApprove={props.onApprove}
          onDeny={props.onDeny}
        />
      )}
    </>
  );
}

export function RunTrace<TSource = RunTraceData>(props: RunTraceProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !data || data.spans.length === 0);
  const labels = useMemo(() => ({ ...DEFAULT_RUN_TRACE_LABELS, ...props.labels }), [props.labels]);
  const { view, setView } = useRunTraceView(props);

  return (
    <article
      aria-label={labels.region}
      aria-busy={status === "loading" || undefined}
      data-slot="run-trace"
      data-status={status}
      data-run-status={data?.status}
      data-flush={props.flush || undefined}
      className={cn(rtrRoot, props.className)}
      {...nativeArticleProps(props)}
    >
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={5}
      >
        {status === "success" && data && (
          <RunTraceContent
            data={data}
            props={props}
            view={view}
            onViewChange={setView}
            labels={labels}
          />
        )}
      </DataState>
    </article>
  );
}
