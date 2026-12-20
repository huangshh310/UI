"use client";

/**
 * InferenceTrace：将本地模型单次推理请求的权重加载、分词、预填充、KV 缓存、解码与流式输出绘制在同一时间轴瀑布图中。
 * 数据由使用者提供（data，可经 adapter 转换），组件负责时间轴推导、加载 / 空 / 错误状态与渲染。
 */
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { useReducedMotion } from "motion/react";
import { useMemo } from "react";
import { TraceChart } from "./inference-trace.chart.js";
import {
  buildInferenceTraceModel,
  DEFAULT_INFERENCE_TRACE_LABELS,
  formatTraceDuration,
  formatTraceValue,
} from "./inference-trace.model.js";
import { TraceHeader, TraceSummaryBar, type TraceView } from "./inference-trace.parts.js";
import type {
  InferenceTraceBaseProps,
  InferenceTraceData,
  InferenceTraceProps,
} from "./inference-trace.types.js";
import { itrcRoot } from "./inference-trace.variants.js";

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeArticleProps<TSource>(props: InferenceTraceProps<TSource>) {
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
    span: _span,
    surface: _surface,
    formatDuration: _formatDuration,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useTraceView({ labels, formatDuration, formatValue }: InferenceTraceBaseProps): TraceView {
  const reducedMotion = Boolean(useReducedMotion());
  const merged = useMemo(() => ({ ...DEFAULT_INFERENCE_TRACE_LABELS, ...labels }), [labels]);
  return {
    labels: merged,
    formatDuration: formatDuration ?? formatTraceDuration,
    formatValue: formatValue ?? formatTraceValue,
    reducedMotion,
  };
}

function TraceBody({
  props,
  status,
  data,
  settled,
  view,
}: {
  props: InferenceTraceBaseProps;
  status: ReturnType<typeof resolveDataStatus>;
  data: InferenceTraceData | undefined;
  settled: ReturnType<typeof buildInferenceTraceModel> | null;
  view: TraceView;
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
      {settled && data && (
        <>
          <TraceChart
            computed={settled}
            reducedMotion={view.reducedMotion}
            formatDuration={view.formatDuration}
          />
          <TraceSummaryBar
            computed={settled}
            firstToken={data.firstToken}
            tokens={data.tokens}
            speed={data.speed}
            view={view}
          />
        </>
      )}
    </DataState>
  );
}

export function InferenceTrace<TSource = InferenceTraceData>(props: InferenceTraceProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !data || data.steps.length === 0);
  const view = useTraceView(props);
  const { now, span } = props;
  const surface = props.surface ?? "clean";
  const computed = useMemo(
    () =>
      data &&
      buildInferenceTraceModel({ steps: data.steps, now, span, firstToken: data.firstToken }),
    [data, now, span],
  );
  const settled = status === "success" && computed ? computed : null;

  return (
    <article
      aria-label={view.labels.title}
      aria-busy={status === "loading" || undefined}
      data-slot="inference-trace"
      data-surface={surface}
      data-status={status}
      data-done={settled ? String(settled.done) : undefined}
      className={cn(itrcRoot, props.className)}
      {...nativeArticleProps(props)}
    >
      <TraceHeader
        model={data?.model}
        fallbackName={view.labels.title}
        computed={settled}
        view={view}
      />
      <TraceBody props={props} status={status} data={data} settled={settled} view={view} />
    </article>
  );
}
