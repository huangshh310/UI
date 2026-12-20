"use client";

import { cn } from "@matt-ui/utils";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { FlowDetailPanel, NodeDetailPanel } from "./threat-model.detail.js";
import { FlowEdgeLayer } from "./threat-model.edges.js";
import { BoundaryBox, computeCanvasSize, ThreatNodeCard } from "./threat-model.graph.js";
import type { ThreatFlow, ThreatModelProps, ThreatNode } from "./threat-model.types.js";
import { tmCanvasWrap, tmRoot } from "./threat-model.variants.js";

function subscribeMotion(listener: () => void) {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", listener);
  return () => mq.removeEventListener("change", listener);
}

function useReducedMotionPref() {
  return useSyncExternalStore(
    subscribeMotion,
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

function summarizeNodeStats(nodeId: string, flows: readonly ThreatFlow[], resolved: Set<string>) {
  const touching = flows.filter((f) => f.from === nodeId || f.to === nodeId);
  const incoming = touching.filter((f) => f.to === nodeId);
  const unresolvedRisks = incoming.filter((f) => Boolean(f.risk) && !resolved.has(f.id));
  const hasHigh = unresolvedRisks.some((f) => f.risk?.level === "high");
  return {
    flowCount: touching.length,
    hasPii: incoming.some((f) => f.data === "pii"),
    riskCount: unresolvedRisks.length,
    riskLevel:
      unresolvedRisks.length === 0 ? null : hasHigh ? ("high" as const) : ("medium" as const),
  };
}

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

function stripThreatProps(raw: ThreatModelProps) {
  const {
    name: _n,
    nodes: _nd,
    boundaries: _b,
    flows: _f,
    trace: _t,
    pace: _p,
    onResolve: _or,
    surface: _sf,
    className: _cn,
    ...rest
  } = raw;
  return rest;
}

function ThreatCanvas(props: {
  raw: ThreatModelProps;
  nodeMap: Map<string, ThreatNode>;
  resolvedIds: Set<string>;
  activeFlow: ThreatFlow | undefined;
  selected: { type: "node" | "flow"; id: string } | null;
  onSelect: (next: { type: "node" | "flow"; id: string }) => void;
}) {
  const { raw, nodeMap, resolvedIds, activeFlow, selected, onSelect } = props;
  const canvas = useMemo(() => computeCanvasSize(raw.nodes), [raw.nodes]);

  return (
    <div
      aria-label={raw.name}
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 窄屏下支持键盘横向滚动浏览完整信任边界图
      tabIndex={0}
      className={tmCanvasWrap}
    >
      <div style={{ width: canvas.width, height: canvas.height }} className="relative mx-auto">
        {raw.boundaries.map((b) => (
          <BoundaryBox key={b.id} boundary={b} nodeMap={nodeMap} />
        ))}
        <FlowEdgeLayer
          flows={raw.flows}
          nodeMap={nodeMap}
          resolvedIds={resolvedIds}
          activeFlowId={activeFlow?.id ?? null}
          selectedFlowId={selected?.type === "flow" ? selected.id : null}
          canvas={canvas}
          onSelectFlow={(id) => onSelect({ type: "flow", id })}
        />
        {raw.nodes.map((node) => (
          <ThreatNodeCard
            key={node.id}
            node={node}
            selected={selected?.type === "node" && selected.id === node.id}
            active={activeFlow?.from === node.id || activeFlow?.to === node.id}
            {...summarizeNodeStats(node.id, raw.flows, resolvedIds)}
            onSelect={() => onSelect({ type: "node", id: node.id })}
          />
        ))}
      </div>
    </div>
  );
}

function ThreatSelectionPanels(props: {
  selected: { type: "node" | "flow"; id: string } | null;
  nodeMap: Map<string, ThreatNode>;
  flowMap: Map<string, ThreatFlow>;
  raw: ThreatModelProps;
  resolvedIds: Set<string>;
  onOpenFlow: (id: string) => void;
  onResolve: (id: string) => void;
  onClose: () => void;
}) {
  const { selected, nodeMap, flowMap, raw, resolvedIds, onOpenFlow, onResolve, onClose } = props;
  if (!selected) return null;
  if (selected.type === "node") {
    const node = nodeMap.get(selected.id);
    if (!node) return null;
    return (
      <NodeDetailPanel
        node={node}
        boundaries={raw.boundaries}
        flows={raw.flows}
        nodeMap={nodeMap}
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
      boundaries={raw.boundaries}
      nodeMap={nodeMap}
      resolved={resolvedIds.has(flow.id)}
      onResolve={onResolve}
      onClose={onClose}
    />
  );
}

export function ThreatModel(raw: ThreatModelProps) {
  const reduced = useReducedMotionPref();
  const [selected, setSelected] = useState<{ type: "node" | "flow"; id: string } | null>(null);
  const [resolvedIds, setResolvedIds] = useState<Set<string>>(() => new Set());
  const traceOrder = useMemo(
    () => (raw.trace?.length ? raw.trace : raw.flows.map((f) => f.id)),
    [raw.trace, raw.flows],
  );
  const nodeMap = useMemo(() => new Map(raw.nodes.map((n) => [n.id, n])), [raw.nodes]);
  const flowMap = useMemo(() => new Map(raw.flows.map((f) => [f.id, f])), [raw.flows]);
  const traceIdx = useTraceIndex(traceOrder.length, raw.pace ?? 1300, reduced || Boolean(selected));
  const activeFlow = selected
    ? undefined
    : flowMap.get(traceOrder[traceIdx % Math.max(1, traceOrder.length)] ?? "");

  return (
    <div
      {...stripThreatProps(raw)}
      data-slot="threat-model"
      data-surface={raw.surface ?? "clean"}
      className={cn(tmRoot, raw.className)}
    >
      <ThreatCanvas
        raw={raw}
        nodeMap={nodeMap}
        resolvedIds={resolvedIds}
        activeFlow={activeFlow}
        selected={selected}
        onSelect={setSelected}
      />
      <ThreatSelectionPanels
        selected={selected}
        nodeMap={nodeMap}
        flowMap={flowMap}
        raw={raw}
        resolvedIds={resolvedIds}
        onOpenFlow={(id) => setSelected({ type: "flow", id })}
        onResolve={(flowId) => {
          setResolvedIds((prev) => new Set(prev).add(flowId));
          raw.onResolve?.(flowId);
        }}
        onClose={() => setSelected(null)}
      />
    </div>
  );
}
