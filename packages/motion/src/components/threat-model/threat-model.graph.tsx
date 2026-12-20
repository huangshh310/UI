"use client";

import { cn } from "@matt-ui/utils";
import { AlertTriangle, Bot, Cloud, Database, Lock, User } from "lucide-react";
import type { ThreatBoundary, ThreatFlow, ThreatNode } from "./threat-model.types.js";
import { tmBoundary, tmNodeBtn } from "./threat-model.variants.js";

export const NODE_W = 160;
export const NODE_H = 88;
const COL_GAP = 64;
const ROW_GAP = 42;
const PAD_X = 20;
const PAD_Y = 44;

export interface Point {
  x: number;
  y: number;
}

export function nodeOrigin(node: ThreatNode): Point {
  return {
    x: PAD_X + node.col * (NODE_W + COL_GAP),
    y: PAD_Y + node.row * (NODE_H + ROW_GAP),
  };
}

export function computeCanvasSize(nodes: readonly ThreatNode[]) {
  const maxCol = nodes.reduce((m, n) => Math.max(m, n.col), 0);
  const maxRow = nodes.reduce((m, n) => Math.max(m, n.row), 0);
  return {
    width: PAD_X * 2 + (maxCol + 1) * NODE_W + maxCol * COL_GAP,
    height: PAD_Y + (maxRow + 1) * NODE_H + maxRow * ROW_GAP + 28,
  };
}

function NodeIcon({ kind }: { kind: ThreatNode["kind"] }) {
  if (kind === "person") return <User size={13} />;
  if (kind === "agent") return <Bot size={13} />;
  if (kind === "store") return <Database size={13} />;
  return <Cloud size={13} />;
}

export function BoundaryBox(props: { boundary: ThreatBoundary; nodeMap: Map<string, ThreatNode> }) {
  const pts = props.boundary.nodes
    .map((id) => props.nodeMap.get(id))
    .filter((n): n is ThreatNode => Boolean(n))
    .map(nodeOrigin);
  if (pts.length === 0) return null;
  const minX = Math.min(...pts.map((p) => p.x)) - 14;
  const minY = Math.min(...pts.map((p) => p.y)) - 30;
  const maxX = Math.max(...pts.map((p) => p.x + NODE_W)) + 14;
  const maxY = Math.max(...pts.map((p) => p.y + NODE_H)) + 14;

  return (
    <div
      aria-hidden="true"
      style={{ left: minX, top: minY, width: maxX - minX, height: maxY - minY }}
      className={tmBoundary}
    >
      <span className="absolute top-2 left-3 rounded-md bg-card px-1.5 py-0.5 text-[10.5px] font-medium text-muted-foreground ring-1 ring-border/70">
        {props.boundary.label}
      </span>
    </div>
  );
}

function NodeMetaBar(props: {
  hasPii: boolean;
  tags: readonly string[];
  riskCount: number;
  riskLevel: "high" | "medium" | null;
  flowCount: number;
}) {
  const { hasPii, tags, riskCount, riskLevel, flowCount } = props;
  return (
    <span className="flex w-full items-center justify-between gap-1 rounded-lg group-data-[surface=classic]/tm:bg-card group-data-[surface=classic]/tm:px-1.5 group-data-[surface=classic]/tm:py-1">
      <span className="flex min-w-0 items-center gap-1 overflow-hidden">
        {hasPii && (
          <span className="shrink-0 rounded bg-card px-1 py-0.5 text-[10px] font-semibold text-trail-strong ring-1 ring-trail-strong/40">
            PII
          </span>
        )}
        {tags.map((t) => (
          <span
            key={t}
            className="truncate rounded bg-card px-1.5 py-0.5 text-[10px] text-card-foreground ring-1 ring-border group-data-[surface=classic]/tm:rounded-full"
          >
            {t}
          </span>
        ))}
      </span>
      {riskCount > 0 ? (
        <span
          className={cn(
            "inline-flex shrink-0 items-center gap-0.5 rounded bg-card px-1 py-0.5 text-[10px] font-semibold ring-1 tabular-nums",
            riskLevel === "high"
              ? "text-destructive ring-destructive/45"
              : "text-warning ring-warning/45",
          )}
        >
          <AlertTriangle size={10} aria-hidden="true" />
          {riskCount}
        </span>
      ) : (
        <span className="shrink-0 text-[10px] text-muted-foreground tabular-nums">
          ⇄ {flowCount}
        </span>
      )}
    </span>
  );
}

interface ThreatNodeCardProps {
  node: ThreatNode;
  selected: boolean;
  active: boolean;
  hasPii: boolean;
  flowCount: number;
  riskCount: number;
  riskLevel: "high" | "medium" | null;
  onSelect: () => void;
}

export function ThreatNodeCard(props: ThreatNodeCardProps) {
  const { node, selected, active, hasPii, flowCount, riskCount, riskLevel, onSelect } = props;
  const origin = nodeOrigin(node);
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      style={{ left: origin.x, top: origin.y, width: NODE_W, height: NODE_H }}
      className={cn(
        tmNodeBtn,
        selected && "ring-2 ring-trail-strong",
        active && !selected && "ring-2 ring-trail-strong/55",
      )}
    >
      <span className="flex w-full items-center gap-2">
        <span
          aria-hidden="true"
          className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-muted text-card-foreground"
        >
          <NodeIcon kind={node.kind} />
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-xs leading-4 font-semibold text-card-foreground">
            {node.name}
          </span>
          {node.detail && (
            <span className="truncate text-[10.5px] leading-3.5 text-muted-foreground">
              {node.detail}
            </span>
          )}
        </span>
      </span>
      <NodeMetaBar
        hasPii={hasPii}
        tags={(node.tags ?? []).slice(0, 2)}
        riskCount={riskCount}
        riskLevel={riskLevel}
        flowCount={flowCount}
      />
    </button>
  );
}

function flowEndpoints(from: ThreatNode, to: ThreatNode): { start: Point; end: Point; mid: Point } {
  const a = nodeOrigin(from);
  const b = nodeOrigin(to);
  if (Math.abs(from.col - to.col) < 0.05) {
    const down = to.row >= from.row;
    const start = { x: a.x + NODE_W / 2, y: down ? a.y + NODE_H : a.y };
    const end = { x: b.x + NODE_W / 2, y: down ? b.y : b.y + NODE_H };
    return { start, end, mid: { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 } };
  }
  const right = to.col >= from.col;
  const start = { x: right ? a.x + NODE_W : a.x, y: a.y + NODE_H / 2 };
  const end = { x: right ? b.x : b.x + NODE_W, y: b.y + NODE_H / 2 };
  return { start, end, mid: { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 } };
}

function FlowBadgeButton(props: {
  flow: ThreatFlow;
  fromName: string;
  toName: string;
  mid: Point;
  riskLevel: "high" | "medium" | null;
  selected: boolean;
  onSelect: () => void;
}) {
  const { flow, fromName, toName, mid, riskLevel, selected, onSelect } = props;
  const riskText = riskLevel ? `，${riskLevel === "high" ? "高风险" : "中风险"}` : "";
  const tone =
    riskLevel === "high"
      ? "bg-card text-destructive ring-1 ring-destructive/45"
      : riskLevel === "medium"
        ? "bg-card text-warning ring-1 ring-warning/45"
        : "bg-card text-muted-foreground ring-1 ring-border";

  return (
    <button
      type="button"
      title={`${fromName} → ${toName}：${flow.label}`}
      aria-label={`${fromName} 到 ${toName}，${flow.label}${riskText}`}
      aria-pressed={selected}
      onClick={onSelect}
      style={{ left: mid.x - 12, top: mid.y - 12 }}
      className={cn(
        "m-0 absolute z-[3] inline-flex h-6 w-6 cursor-pointer appearance-none items-center justify-center rounded-md border-0 p-0 shadow-xs transition-transform hover:scale-105",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        tone,
        selected && "ring-2 ring-trail-strong",
      )}
    >
      {riskLevel ? <AlertTriangle size={12} /> : <Lock size={11} />}
    </button>
  );
}

function resolveEdgeStroke(riskLevel: "high" | "medium" | null, active: boolean): string {
  if (riskLevel === "high") return "var(--ui-destructive)";
  if (riskLevel === "medium") return "var(--ui-warning)";
  return active ? "var(--ui-trail-strong)" : "var(--ui-border)";
}

interface FlowEdgeLayerProps {
  flows: readonly ThreatFlow[];
  nodeMap: Map<string, ThreatNode>;
  resolvedIds: Set<string>;
  activeFlowId: string | null;
  selectedFlowId: string | null;
  canvas: { width: number; height: number };
  onSelectFlow: (id: string) => void;
}

export function FlowEdgeLayer(props: FlowEdgeLayerProps) {
  const { flows, nodeMap, resolvedIds, activeFlowId, selectedFlowId, canvas, onSelectFlow } = props;
  const items = flows
    .map((flow) => {
      const from = nodeMap.get(flow.from);
      const to = nodeMap.get(flow.to);
      if (!from || !to) return null;
      const riskLevel = flow.risk && !resolvedIds.has(flow.id) ? flow.risk.level : null;
      return { flow, from, to, geo: flowEndpoints(from, to), riskLevel };
    })
    .filter((v): v is NonNullable<typeof v> => v !== null);

  return (
    <>
      <svg
        aria-hidden="true"
        width={canvas.width}
        height={canvas.height}
        className="pointer-events-none absolute inset-0"
      >
        {items.map(({ flow, geo, riskLevel }) => {
          const isActive = activeFlowId === flow.id || selectedFlowId === flow.id;
          const stroke = resolveEdgeStroke(riskLevel, isActive);
          const d = `M ${geo.start.x} ${geo.start.y} C ${geo.mid.x} ${geo.start.y}, ${geo.mid.x} ${geo.end.y}, ${geo.end.x} ${geo.end.y}`;
          return (
            <g key={flow.id}>
              <path d={d} fill="none" stroke={stroke} strokeWidth={isActive ? 2 : 1.35} />
              <circle cx={geo.start.x} cy={geo.start.y} r="3" fill={stroke} />
              <circle cx={geo.end.x} cy={geo.end.y} r="3" fill={stroke} />
            </g>
          );
        })}
      </svg>
      {items.map(({ flow, from, to, geo, riskLevel }) => (
        <FlowBadgeButton
          key={flow.id}
          flow={flow}
          fromName={from.name}
          toName={to.name}
          mid={geo.mid}
          riskLevel={riskLevel}
          selected={selectedFlowId === flow.id}
          onSelect={() => onSelectFlow(flow.id)}
        />
      ))}
    </>
  );
}
