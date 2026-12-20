"use client";

/**
 * AgentFlameGraph：以火焰图展示使用者提供的调用树（data，可经 adapter 转换）。
 * 组件负责按耗时 / Token / 费用缩放、检索、放大、加载 / 空 / 错误状态与失败调用重试回调。
 */
import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { useEffect, useMemo, useState, type KeyboardEvent } from "react";
import {
  DEFAULT_AGENT_FLAME_GRAPH_LABELS,
  dollarCost,
  flameLayout,
  flameRoot,
  flameSearch,
  flameTime,
  flameTokens,
  type FlameFormats,
} from "./agent-flame-graph.model.js";
import { FlameToolbar } from "./agent-flame-graph.toolbar.js";
import { FlameTree } from "./agent-flame-graph.tree.js";
import type {
  AgentFlameGraphBaseProps,
  AgentFlameGraphData,
  AgentFlameGraphLabels,
  AgentFlameGraphProps,
  FlameNode,
} from "./agent-flame-graph.types.js";
import { agentFlameGraphVariants, flameStyles } from "./agent-flame-graph.variants.js";

function useFlameValue<T>(
  value: T | undefined,
  initial: T,
  change: ((next: T) => void) | undefined,
) {
  const [local, setLocal] = useState(initial);
  const update = (next: T) => {
    if (value === undefined) setLocal(next);
    change?.(next);
  };
  return [value === undefined ? local : value, update] as const;
}
function useElapsed(root: FlameNode, now: number | undefined, startedAt: number | undefined) {
  const [elapsed, setElapsed] = useState(0);
  const liveId = now === undefined && root.end === undefined ? root.id : undefined;
  useEffect(() => {
    if (liveId === undefined) return;
    const start = startedAt ?? Date.now();
    const tick = () => setElapsed(Date.now() - start);
    tick();
    const timer = window.setInterval(tick, 200);
    return () => window.clearInterval(timer);
  }, [liveId, startedAt]);
  return now ?? root.end ?? elapsed;
}
function useFormats(formatValue: AgentFlameGraphBaseProps["formatValue"]): FlameFormats {
  return useMemo(
    () =>
      formatValue
        ? {
            time: (value) => formatValue(value, "time"),
            tokens: (value) => formatValue(value, "tokens"),
            cost: (value) => formatValue(value, "cost"),
          }
        : { time: flameTime, tokens: flameTokens, cost: dollarCost },
    [formatValue],
  );
}
function useGraph(root: FlameNode, props: AgentFlameGraphBaseProps, labels: AgentFlameGraphLabels) {
  const [metric, setMetric] = useFlameValue(
    props.metric,
    props.defaultMetric ?? "time",
    props.onMetricChange,
  );
  const [selection, setZoom] = useFlameValue(
    props.zoomId,
    props.defaultZoomId ?? null,
    props.onZoomChange,
  );
  const [query, setQuery] = useFlameValue(
    props.query,
    props.defaultQuery ?? "",
    props.onQueryChange,
  );
  const elapsed = useElapsed(root, props.now, props.startedAt);
  const frame = useMemo(() => flameRoot(root, elapsed), [root, elapsed]);
  const layout = useMemo(() => flameLayout(frame, selection, metric), [frame, selection, metric]);
  const result = useMemo(() => flameSearch(frame, query, metric), [frame, query, metric]);
  const formats = useFormats(props.formatValue);
  const zoom = (id: string | null) => setZoom(id === root.id ? null : id);
  return { metric, setMetric, query, setQuery, zoom, layout, result, formats, labels };
}

interface ContentProps {
  root: FlameNode;
  props: AgentFlameGraphBaseProps;
  labels: AgentFlameGraphLabels;
}
function FlameContent({ root, props, labels }: ContentProps) {
  const graph = useGraph(root, props, labels);
  const { layout, result } = graph;
  function keyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.defaultPrevented || !layout.scope.parent) return;
    if (event.key !== "Escape" && event.key !== "Backspace") return;
    if (event.target instanceof HTMLInputElement && event.target.type !== "radio") return;
    event.preventDefault();
    graph.zoom(layout.scope.parent.node.id);
  }
  return (
    <>
      <FlameToolbar
        {...graph}
        onBack={keyDown}
        path={layout.path}
        title={props.title ?? labels.title}
      />
      <FlameTree {...graph} onBack={keyDown} matches={result?.matches} retry={props.onRetryNode} />
    </>
  );
}

const FlameStatusView = ({
  status,
  props,
  labels,
}: {
  status: DataStatus;
  props: AgentFlameGraphBaseProps;
  labels: AgentFlameGraphLabels;
}) => (
  <>
    <div
      data-flame-top=""
      className="flex min-h-[66px] items-center border-0 border-b border-solid border-border px-4 py-3 text-[13px] leading-[18px] font-medium"
    >
      <span className="truncate">{props.title ?? labels.title}</span>
    </div>
    <DataState
      className="mx-3 mt-3 min-h-[244px]"
      status={status}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={labels}
    />
  </>
);

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeDivProps<TSource>(props: AgentFlameGraphProps<TSource>) {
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
    now: _now,
    startedAt: _startedAt,
    metric: _metric,
    defaultMetric: _defaultMetric,
    onMetricChange: _onMetricChange,
    zoomId: _zoomId,
    defaultZoomId: _defaultZoomId,
    onZoomChange: _onZoomChange,
    query: _query,
    defaultQuery: _defaultQuery,
    onQueryChange: _onQueryChange,
    onRetryNode: _onRetryNode,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

export function AgentFlameGraph<TSource = AgentFlameGraphData>(
  props: AgentFlameGraphProps<TSource>,
) {
  const root = useAdaptedData(props);
  const status = resolveDataStatus(props.status, root === undefined);
  const { labels: custom } = props;
  const labels = useMemo(() => ({ ...DEFAULT_AGENT_FLAME_GRAPH_LABELS, ...custom }), [custom]);
  return (
    <div
      {...nativeDivProps(props)}
      data-slot="agent-flame-graph"
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={cn(agentFlameGraphVariants, "pb-3", props.className)}
    >
      <style>{flameStyles}</style>
      {status === "success" && root ? (
        <FlameContent root={root} props={props} labels={labels} />
      ) : (
        <FlameStatusView
          status={status === "success" ? "empty" : status}
          props={props}
          labels={labels}
        />
      )}
    </div>
  );
}
