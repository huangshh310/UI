"use client";

import { cn } from "@matt-ui/utils";
import { type ReactNode, useRef } from "react";
import type { aggregateFlowData, NodeSummary } from "./token-flow.model.js";
import { FlowNodeCard, UnitToggle } from "./token-flow.parts.js";
import { SankeyRibbonLayer } from "./token-flow.svg.js";
import type { TokenFlowLabels, TokenFlowUnit, TokenLink } from "./token-flow.types.js";

function FlowColumn(props: {
  heading: string;
  showHeading: boolean;
  nodes: readonly NodeSummary[];
  unit: TokenFlowUnit;
  classicAccent: boolean;
  selectedId: string | null;
  connectedIds: Set<string>;
  formatValue: (value: number, unit: TokenFlowUnit) => string;
  labels: Pick<TokenFlowLabels, "pricePerThousand">;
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
          formatValue={props.formatValue}
          labels={props.labels}
          onSelect={() => props.onToggle(node.id)}
        />
      ))}
    </div>
  );
}

export function FlowHeader(props: {
  titleId: string;
  title: ReactNode;
  classic: boolean;
  unit: TokenFlowUnit;
  summary: { totalTokens: number; totalCost: number; deltaBadge: string | null } | null;
  formatValue: (value: number, unit: TokenFlowUnit) => string;
  labels: TokenFlowLabels;
  onUnitChange: (next: TokenFlowUnit) => void;
}) {
  const { titleId, title, classic, unit, summary, formatValue, labels, onUnitChange } = props;
  const primary = summary
    ? unit === "tokens"
      ? `${formatValue(summary.totalTokens, "tokens")} ${labels.tokensSuffix}`
      : formatValue(summary.totalCost, "cost")
    : null;
  const secondary = summary
    ? unit === "tokens"
      ? formatValue(summary.totalCost, "cost")
      : `${formatValue(summary.totalTokens, "tokens")} ${labels.tokensSuffix}`
    : null;

  return (
    <div
      data-slot="token-flow-header"
      className={cn(
        "flex flex-wrap items-center justify-between gap-2 pb-2.5",
        classic && "border-b border-border",
      )}
    >
      <div>
        <p id={titleId} className="m-0 text-sm font-semibold text-card-foreground">
          {title}
        </p>
        {summary && (
          <p className="m-0 mt-0.5 flex flex-wrap items-baseline gap-2 text-xs text-muted-foreground tabular-nums">
            <span className="text-lg font-semibold text-card-foreground">{primary}</span>
            <span>{secondary}</span>
            {summary.deltaBadge && (
              <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-card-foreground">
                {summary.deltaBadge}
              </span>
            )}
          </p>
        )}
      </div>
      <UnitToggle unit={unit} labels={labels} onChange={onUnitChange} />
    </div>
  );
}

export interface FlowColumnsGridProps {
  data: ReturnType<typeof aggregateFlowData>;
  links: readonly TokenLink[];
  colorMap: Map<string, string>;
  unit: TokenFlowUnit;
  classic: boolean;
  selectedId: string | null;
  connectedIds: Set<string>;
  streaming: boolean;
  reduced: boolean;
  formatValue: (value: number, unit: TokenFlowUnit) => string;
  labels: TokenFlowLabels;
  onToggle: (id: string) => void;
}

function buildColumnDefs(p: FlowColumnsGridProps) {
  return [
    {
      key: "sources",
      heading: p.labels.columnSources,
      nodes: p.data.sourceNodes,
      classicAccent: p.classic,
    },
    {
      key: "models",
      heading: p.labels.columnModels,
      nodes: p.data.modelNodes,
      classicAccent: false,
    },
    {
      key: "outcomes",
      heading: p.labels.columnOutcomes,
      nodes: p.data.outcomeNodes,
      classicAccent: p.classic,
    },
  ] as const;
}

export function FlowColumnsGrid(p: FlowColumnsGridProps) {
  const gridRef = useRef<HTMLDivElement>(null);
  const cols = buildColumnDefs(p);

  return (
    <div
      data-slot="token-flow-grid"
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
          formatValue={p.formatValue}
          heading={col.heading}
          key={col.key}
          labels={p.labels}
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
