"use client";

import { cn } from "@matt-ui/utils";
import { useReducedMotion } from "motion/react";
import { useMemo, useRef, useState } from "react";
import {
  aggregateFlowData,
  formatDeltaBadge,
  formatFlowCost,
  formatFlowTokens,
  type NodeSummary,
} from "./token-flow.model.js";
import { FlowNodeCard, FlowNodeDetail, UnitToggle } from "./token-flow.parts.js";
import { SankeyRibbonLayer } from "./token-flow.svg.js";
import type { TokenFlowProps, TokenFlowUnit } from "./token-flow.types.js";
import { tflRoot } from "./token-flow.variants.js";

function FlowColumn(props: {
  heading: string;
  showHeading: boolean;
  nodes: readonly NodeSummary[];
  unit: TokenFlowUnit;
  classicAccent: boolean;
  selectedId: string | null;
  connectedIds: Set<string>;
  onToggle: (id: string) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      {props.showHeading && (
        <span className="text-[10.5px] font-semibold tracking-wider text-muted-foreground uppercase">
          {props.heading}
        </span>
      )}
      {props.nodes.map((node) => (
        <FlowNodeCard
          key={node.id}
          node={node}
          unit={props.unit}
          classicAccent={props.classicAccent}
          selected={props.selectedId === node.id}
          dimmed={props.selectedId !== null && !props.connectedIds.has(node.id)}
          onSelect={() => props.onToggle(node.id)}
        />
      ))}
    </div>
  );
}

function stripFlowProps(raw: TokenFlowProps) {
  const {
    sources: _s,
    models: _m,
    outcomes: _o,
    links: _l,
    previous: _p,
    unit: _u,
    defaultUnit: _du,
    onUnitChange: _ou,
    streaming: _st,
    title: _t,
    height: _h,
    surface: _sf,
    className: _cn,
    ...rest
  } = raw;
  return rest;
}

function FlowHeader(props: {
  title: string;
  classic: boolean;
  unit: TokenFlowUnit;
  totalTokens: number;
  totalCost: number;
  deltaBadge: string | null;
  onUnitChange: (next: TokenFlowUnit) => void;
}) {
  const { title, classic, unit, totalTokens, totalCost, deltaBadge, onUnitChange } = props;
  const primary =
    unit === "tokens" ? `${formatFlowTokens(totalTokens)} tokens` : formatFlowCost(totalCost);
  const secondary =
    unit === "tokens" ? formatFlowCost(totalCost) : `${formatFlowTokens(totalTokens)} tokens`;
  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-2 pb-2.5",
        classic && "border-b border-border",
      )}
    >
      <div>
        <p className="m-0 text-sm font-semibold text-card-foreground">{title}</p>
        <p className="m-0 mt-0.5 flex flex-wrap items-baseline gap-2 text-xs text-muted-foreground tabular-nums">
          <span className="text-lg font-semibold text-card-foreground">{primary}</span>
          <span>{secondary}</span>
          {deltaBadge && (
            <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-card-foreground">
              {deltaBadge}
            </span>
          )}
        </p>
      </div>
      <UnitToggle unit={unit} onChange={onUnitChange} />
    </div>
  );
}

function collectConnected(
  selectedId: string | null,
  links: readonly TokenFlowProps["links"][number][],
) {
  const set = new Set<string>();
  if (!selectedId) return set;
  set.add(selectedId);
  for (const l of links) {
    if (l.from === selectedId) set.add(l.to);
    if (l.to === selectedId) set.add(l.from);
  }
  return set;
}

interface FlowColumnsGridProps {
  data: ReturnType<typeof aggregateFlowData>;
  links: TokenFlowProps["links"];
  colorMap: Map<string, string>;
  unit: TokenFlowUnit;
  classic: boolean;
  selectedId: string | null;
  connectedIds: Set<string>;
  streaming: boolean;
  reduced: boolean;
  onToggle: (id: string) => void;
}

function FlowColumnsGrid(p: FlowColumnsGridProps) {
  const gridRef = useRef<HTMLDivElement>(null);
  const cols = [
    { heading: "来源", nodes: p.data.sourceNodes, classicAccent: p.classic },
    { heading: "模型", nodes: p.data.modelNodes, classicAccent: false },
    { heading: "结果", nodes: p.data.outcomeNodes, classicAccent: p.classic },
  ] as const;

  return (
    <div
      ref={gridRef}
      className="relative mt-3 grid grid-cols-1 gap-3 @min-[38rem]/tfl:grid-cols-3 @min-[38rem]/tfl:items-center @min-[38rem]/tfl:gap-12"
    >
      <SankeyRibbonLayer
        colorMap={p.colorMap}
        containerRef={gridRef}
        links={p.links}
        reduced={p.reduced}
        selectedId={p.selectedId}
        streaming={p.streaming}
        unit={p.unit}
      />
      {cols.map((col) => (
        <FlowColumn
          classicAccent={col.classicAccent}
          connectedIds={p.connectedIds}
          heading={col.heading}
          key={col.heading}
          nodes={col.nodes}
          onToggle={p.onToggle}
          selectedId={p.selectedId}
          showHeading={p.classic}
          unit={p.unit}
        />
      ))}
    </div>
  );
}

function useTokenFlowModel(raw: TokenFlowProps, selectedId: string | null) {
  const data = useMemo(
    () => aggregateFlowData(raw.sources, raw.models, raw.outcomes, raw.links),
    [raw.sources, raw.models, raw.outcomes, raw.links],
  );
  const allNodes = useMemo(
    () => [...data.sourceNodes, ...data.modelNodes, ...data.outcomeNodes],
    [data],
  );
  const nameMap = useMemo(() => new Map(allNodes.map((n) => [n.id, n.label])), [allNodes]);
  const colorMap = useMemo(() => new Map(allNodes.map((n) => [n.id, n.color])), [allNodes]);
  const connectedIds = useMemo(
    () => collectConnected(selectedId, raw.links),
    [selectedId, raw.links],
  );
  const selectedNode = allNodes.find((n) => n.id === selectedId) ?? null;
  return { data, nameMap, colorMap, connectedIds, selectedNode };
}

export function TokenFlow(raw: TokenFlowProps) {
  const reduced = Boolean(useReducedMotion());
  const [internalUnit, setInternalUnit] = useState<TokenFlowUnit>(raw.defaultUnit ?? "tokens");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const unit = raw.unit ?? internalUnit;
  const surface = raw.surface ?? "clean";
  const classic = surface === "classic";
  const m = useTokenFlowModel(raw, selectedId);

  return (
    <div
      {...stripFlowProps(raw)}
      data-slot="token-flow"
      data-surface={surface}
      className={cn(tflRoot, raw.className)}
    >
      <FlowHeader
        classic={classic}
        deltaBadge={formatDeltaBadge(unit, m.data.totalTokens, m.data.totalCost, raw.previous)}
        onUnitChange={(next) => {
          if (raw.unit === undefined) setInternalUnit(next);
          raw.onUnitChange?.(next);
        }}
        title={raw.title ?? "Token 流向"}
        totalCost={m.data.totalCost}
        totalTokens={m.data.totalTokens}
        unit={unit}
      />
      <FlowColumnsGrid
        classic={classic}
        colorMap={m.colorMap}
        connectedIds={m.connectedIds}
        data={m.data}
        links={raw.links}
        onToggle={(id) => setSelectedId((cur) => (cur === id ? null : id))}
        reduced={reduced}
        selectedId={selectedId}
        streaming={Boolean(raw.streaming)}
        unit={unit}
      />
      {m.selectedNode && (
        <FlowNodeDetail
          links={raw.links}
          nameMap={m.nameMap}
          node={m.selectedNode}
          onClose={() => setSelectedId(null)}
        />
      )}
    </div>
  );
}
