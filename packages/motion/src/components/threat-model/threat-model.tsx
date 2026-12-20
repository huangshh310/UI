"use client";

import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { useReducedMotion } from "motion/react";
import { useEffect, useId, useMemo, useState } from "react";
import { FlowDetailPanel, NodeDetailPanel } from "./threat-model.detail.js";
import { FlowEdgeLayer } from "./threat-model.edges.js";
import { BoundaryBox, computeCanvasSize, ThreatNodeCard } from "./threat-model.graph.js";
import { DEFAULT_THREAT_MODEL_LABELS, summarizeNodeStats } from "./threat-model.model.js";
import type {
  ThreatFlow,
  ThreatModelBaseProps,
  ThreatModelData,
  ThreatModelLabels,
  ThreatModelProps,
  ThreatModelSelection,
  ThreatNode,
} from "./threat-model.types.js";
import { tmCanvasWrap, tmRoot } from "./threat-model.variants.js";

function useTraceIndex(length: number, pace: number, paused: boolean) {
  const [traceIdx, setTraceIdx] = useState(0);
  useEffect(() => {
    if (paused || length <= 1) return;
    const ms = Math.max(500, Math.min(4000, pace));
    const timer = window.setInterval(() => setTraceIdx((i) => (i + 1) % length), ms);
    return () => window.clearInterval(timer);
  }, [paused, length, pace]);
  return traceIdx;
}

function stripThreatProps<TSource>(raw: ThreatModelProps<TSource>) {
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
    canvasLabel: _canvasLabel,
    pace: _pace,
    surface: _surface,
    selection: _selection,
    defaultSelection: _defaultSelection,
    onSelectionChange: _onSelectionChange,
    resolvedIds: _resolvedIds,
    defaultResolvedIds: _defaultResolvedIds,
    onResolvedIdsChange: _onResolvedIdsChange,
    onResolve: _onResolve,
    labels: _labels,
    className: _className,
    ...rest
  } = raw;
  return rest;
}

function useThreatSelection(props: ThreatModelBaseProps) {
  const [inner, setInner] = useState<ThreatModelSelection>(props.defaultSelection ?? null);
  const selected = props.selection !== undefined ? props.selection : inner;
  const setSelected = (next: ThreatModelSelection) => {
    if (props.selection === undefined) setInner(next);
    props.onSelectionChange?.(next);
  };
  return { selected, setSelected };
}

function useThreatResolved(props: ThreatModelBaseProps) {
  const [inner, setInner] = useState<string[]>(() => [...(props.defaultResolvedIds ?? [])]);
  const list = props.resolvedIds ?? inner;
  const resolvedSet = useMemo(() => new Set(list), [list]);
  const resolveFlow = (flowId: string, flow: ThreatFlow) => {
    if (!resolvedSet.has(flowId)) {
      const next = [...list, flowId];
      if (props.resolvedIds === undefined) setInner(next);
      props.onResolvedIdsChange?.(next);
    }
    props.onResolve?.(flowId, flow);
  };
  return { resolvedSet, resolveFlow: props.onResolve ? resolveFlow : undefined };
}

interface ThreatCanvasProps {
  data: ThreatModelData;
  canvasLabel: string;
  nodeMap: Map<string, ThreatNode>;
  resolvedIds: ReadonlySet<string>;
  activeFlow: ThreatFlow | undefined;
  selected: ThreatModelSelection;
  reduced: boolean;
  labels: ThreatModelLabels;
  onSelect: (next: ThreatModelSelection) => void;
}

function ThreatNodeList({
  data,
  resolvedIds,
  activeFlow,
  selected,
  piiTag,
  onSelect,
}: Pick<ThreatCanvasProps, "data" | "resolvedIds" | "activeFlow" | "selected" | "onSelect"> & {
  piiTag: string;
}) {
  return (
    <>
      {data.nodes.map((node) => (
        <ThreatNodeCard
          key={node.id}
          node={node}
          piiTag={piiTag}
          selected={selected?.type === "node" && selected.id === node.id}
          active={activeFlow?.from === node.id || activeFlow?.to === node.id}
          {...summarizeNodeStats(node.id, data.flows, resolvedIds)}
          onSelect={() => onSelect({ type: "node", id: node.id })}
        />
      ))}
    </>
  );
}

function ThreatCanvas(p: ThreatCanvasProps) {
  const canvas = useMemo(() => computeCanvasSize(p.data.nodes), [p.data.nodes]);
  return (
    <div
      data-slot="threat-model-canvas"
      aria-label={p.canvasLabel}
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 窄屏下支持键盘横向滚动浏览完整信任边界图
      tabIndex={0}
      className={tmCanvasWrap}
    >
      <div style={{ width: canvas.width, height: canvas.height }} className="relative mx-auto">
        {p.data.boundaries.map((b) => (
          <BoundaryBox key={b.id} boundary={b} nodeMap={p.nodeMap} />
        ))}
        <FlowEdgeLayer
          flows={p.data.flows}
          nodeMap={p.nodeMap}
          resolvedIds={p.resolvedIds}
          activeFlowId={p.activeFlow?.id ?? null}
          selectedFlowId={p.selected?.type === "flow" ? p.selected.id : null}
          canvas={canvas}
          reduced={p.reduced}
          labels={p.labels}
          onSelectFlow={(id) => p.onSelect({ type: "flow", id })}
        />
        <ThreatNodeList
          data={p.data}
          resolvedIds={p.resolvedIds}
          activeFlow={p.activeFlow}
          selected={p.selected}
          piiTag={p.labels.piiTag}
          onSelect={p.onSelect}
        />
      </div>
    </div>
  );
}

function ThreatSelectionPanels(props: {
  selected: ThreatModelSelection;
  nodeMap: Map<string, ThreatNode>;
  flowMap: Map<string, ThreatFlow>;
  data: ThreatModelData;
  resolvedIds: ReadonlySet<string>;
  labels: ThreatModelLabels;
  onOpenFlow: (id: string) => void;
  onResolve?: (id: string, flow: ThreatFlow) => void;
  onClose: () => void;
}) {
  const { selected, nodeMap, flowMap, data, resolvedIds, labels, onOpenFlow, onResolve, onClose } =
    props;
  if (!selected) return null;
  if (selected.type === "node") {
    const node = nodeMap.get(selected.id);
    if (!node) return null;
    return (
      <NodeDetailPanel
        node={node}
        boundaries={data.boundaries}
        flows={data.flows}
        nodeMap={nodeMap}
        labels={labels}
        onOpenFlow={onOpenFlow}
        onClose={onClose}
      />
    );
  }
  const flow = flowMap.get(selected.id);
  if (!flow) return null;
  return (
    <FlowDetailPanel
      flow={flow}
      boundaries={data.boundaries}
      nodeMap={nodeMap}
      resolved={resolvedIds.has(flow.id)}
      labels={labels}
      onResolve={onResolve}
      onClose={onClose}
    />
  );
}

function useThreatGraphMaps(
  data: ThreatModelData,
  pace: number,
  paused: boolean,
  selected: ThreatModelSelection,
) {
  const traceOrder = useMemo(
    () => (data.trace?.length ? data.trace : data.flows.map((f) => f.id)),
    [data.trace, data.flows],
  );
  const nodeMap = useMemo(() => new Map(data.nodes.map((n) => [n.id, n])), [data.nodes]);
  const flowMap = useMemo(() => new Map(data.flows.map((f) => [f.id, f])), [data.flows]);
  const traceIdx = useTraceIndex(traceOrder.length, pace, paused);
  const activeFlow = selected
    ? undefined
    : flowMap.get(traceOrder[traceIdx % Math.max(1, traceOrder.length)] ?? "");
  return { nodeMap, flowMap, activeFlow };
}

function ThreatModelBody({
  data,
  props,
  labels,
}: {
  data: ThreatModelData;
  props: ThreatModelBaseProps;
  labels: ThreatModelLabels;
}) {
  const reduced = Boolean(useReducedMotion());
  const { selected, setSelected } = useThreatSelection(props);
  const { resolvedSet, resolveFlow } = useThreatResolved(props);
  const { nodeMap, flowMap, activeFlow } = useThreatGraphMaps(
    data,
    props.pace ?? 1300,
    reduced || Boolean(selected),
    selected,
  );
  const canvasLabel =
    props.canvasLabel ?? (typeof props.title === "string" ? props.title : labels.defaultTitle);

  return (
    <>
      <ThreatCanvas
        data={data}
        canvasLabel={canvasLabel}
        nodeMap={nodeMap}
        resolvedIds={resolvedSet}
        activeFlow={activeFlow}
        selected={selected}
        reduced={reduced}
        labels={labels}
        onSelect={setSelected}
      />
      <ThreatSelectionPanels
        selected={selected}
        nodeMap={nodeMap}
        flowMap={flowMap}
        data={data}
        resolvedIds={resolvedSet}
        labels={labels}
        onOpenFlow={(id) => setSelected({ type: "flow", id })}
        onResolve={resolveFlow}
        onClose={() => setSelected(null)}
      />
    </>
  );
}

export function ThreatModel<TSource = ThreatModelData>(raw: ThreatModelProps<TSource>) {
  const adapted = useAdaptedData(raw);
  const isEmpty = !adapted || adapted.nodes.length === 0;
  const status = resolveDataStatus(raw.status, isEmpty);
  const titleId = useId();
  const labels = useMemo(() => ({ ...DEFAULT_THREAT_MODEL_LABELS, ...raw.labels }), [raw.labels]);

  return (
    <article
      {...stripThreatProps(raw)}
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      data-slot="threat-model"
      data-surface={raw.surface ?? "clean"}
      data-status={status}
      className={cn(tmRoot, raw.className)}
    >
      <div
        data-slot="threat-model-header"
        className="mb-2 flex items-center justify-between gap-2 px-0.5"
      >
        <p id={titleId} className="m-0 text-sm font-semibold text-card-foreground">
          {raw.title ?? labels.defaultTitle}
        </p>
      </div>
      <DataState
        status={status}
        error={raw.error}
        onRetry={raw.onRetry}
        loadingState={raw.loadingState}
        emptyState={raw.emptyState}
        errorState={raw.errorState}
        labels={labels}
        skeletonRows={4}
      >
        {adapted && <ThreatModelBody data={adapted} props={raw} labels={labels} />}
      </DataState>
    </article>
  );
}
