"use client";

/**
 * ModelPull：展示本地模型分片下载、摘要校验、载入显存与就绪/重试全生命周期的拉取进度卡片。
 * 数据由使用者通过 data / adapter 提供，支持加载 / 空 / 错误状态与运行、重试回调。
 */
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { useReducedMotion } from "motion/react";
import { useId, useMemo } from "react";
import { PullFooterBar } from "./model-pull.footer.js";
import {
  computePullTotals,
  DEFAULT_MODEL_PULL_LABELS,
  formatBytes,
  formatEta,
  formatSpeed,
  type ModelPullView,
} from "./model-pull.model.js";
import { PullFallbackHeader, PullHeader, PullLayerRow } from "./model-pull.parts.js";
import type { ModelPullBaseProps, ModelPullData, ModelPullProps } from "./model-pull.types.js";
import { mplRoot } from "./model-pull.variants.js";

function stripModelPullProps<TSource>(props: ModelPullProps<TSource>) {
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
    surface: _surface,
    formatValue: _formatValue,
    formatSpeed: _formatSpeed,
    formatEta: _formatEta,
    labels: _labels,
    onRun: _onRun,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function usePullView(props: ModelPullBaseProps): ModelPullView {
  const reducedMotion = Boolean(useReducedMotion());
  const labels = useMemo(() => ({ ...DEFAULT_MODEL_PULL_LABELS, ...props.labels }), [props.labels]);
  return {
    labels,
    formatBytes: props.formatValue ?? formatBytes,
    formatSpeed: props.formatSpeed ?? formatSpeed,
    formatEta: props.formatEta ?? formatEta,
    reducedMotion,
  };
}

function ModelPullContent({
  data,
  view,
  onRun,
  onRetry,
}: {
  data: ModelPullData;
  view: ModelPullView;
  onRun?: ModelPullBaseProps["onRun"];
  onRetry?: ModelPullBaseProps["onRetry"];
}) {
  const totals = useMemo(
    () => computePullTotals(data.layers, data.phase, data.loaded ?? 0),
    [data.layers, data.phase, data.loaded],
  );
  return (
    <>
      <ul
        data-slot="model-pull-layers"
        className="m-0 grid min-w-0 grid-cols-1 list-none gap-1.5 p-0"
      >
        {data.layers.map((layer) => (
          <PullLayerRow key={layer.id} layer={layer} phase={data.phase} view={view} />
        ))}
      </ul>
      <PullFooterBar
        model={data.model}
        phase={data.phase}
        speed={data.speed}
        eta={data.eta}
        loadPct={totals.loadPct}
        verifiedCount={totals.verifiedCount}
        totalLayers={data.layers.length}
        failureReason={data.failureReason ?? view.labels.interrupted}
        view={view}
        onRun={onRun}
        onRetry={onRetry}
      />
    </>
  );
}

function PullHeaderRegion({
  settled,
  title,
  titleId,
  view,
}: {
  settled: ModelPullData | undefined;
  title: ModelPullBaseProps["title"];
  titleId: string;
  view: ModelPullView;
}) {
  const totals = useMemo(
    () => (settled ? computePullTotals(settled.layers, settled.phase, settled.loaded ?? 0) : null),
    [settled],
  );
  if (!settled || !totals) {
    return <PullFallbackHeader title={title ?? view.labels.defaultTitle} titleId={titleId} />;
  }
  return (
    <PullHeader
      model={settled.model}
      totalBytes={totals.totalBytes}
      phase={settled.phase}
      pullPct={totals.pullPct}
      loadPct={totals.loadPct}
      titleId={titleId}
      view={view}
    />
  );
}

export function ModelPull<TSource = ModelPullData>(props: ModelPullProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, data === undefined);
  const view = usePullView(props);
  const titleId = useId();
  const settled = status === "success" ? data : undefined;

  return (
    <article
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      data-slot="model-pull"
      data-surface={props.surface ?? "clean"}
      data-status={status}
      data-phase={settled?.phase}
      className={cn(mplRoot, props.className)}
      {...stripModelPullProps(props)}
    >
      <PullHeaderRegion settled={settled} title={props.title} titleId={titleId} view={view} />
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
          <ModelPullContent
            data={settled}
            view={view}
            onRun={props.onRun}
            onRetry={props.onRetry}
          />
        )}
      </DataState>
    </article>
  );
}
