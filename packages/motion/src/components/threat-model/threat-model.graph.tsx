"use client";

import { cn } from "@matt-ui/utils";
import { AlertTriangle, Bot, Cloud, Database, User } from "lucide-react";
import type { ThreatBoundary, ThreatNode } from "./threat-model.types.js";
import { tmBoundary, tmNodeBtn } from "./threat-model.variants.js";

export const NODE_W = 160;
export const NODE_H = 84;
const COL_GAP = 72;
const ROW_GAP = 32;
const PAD_X = 20;
const PAD_Y = 42;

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
      data-slot="threat-model-boundary"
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
  piiTag: string;
  tags: readonly string[];
  riskCount: number;
  riskLevel: "high" | "medium" | null;
  flowCount: number;
}) {
  const { hasPii, piiTag, tags, riskCount, riskLevel, flowCount } = props;
  return (
    <span className="flex w-full items-center justify-between gap-1 rounded-lg group-data-[surface=classic]/tm:bg-card group-data-[surface=classic]/tm:px-1.5 group-data-[surface=classic]/tm:py-1">
      <span className="flex min-w-0 items-center gap-1 overflow-hidden">
        {hasPii && (
          <span className="shrink-0 rounded bg-card px-1 py-0.5 text-[10px] font-semibold text-trail-strong ring-1 ring-trail-strong/40">
            {piiTag}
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
  piiTag: string;
  flowCount: number;
  riskCount: number;
  riskLevel: "high" | "medium" | null;
  onSelect: () => void;
}

export function ThreatNodeCard(props: ThreatNodeCardProps) {
  const { node, selected, active, hasPii, piiTag, flowCount, riskCount, riskLevel, onSelect } =
    props;
  const origin = nodeOrigin(node);
  return (
    <button
      type="button"
      data-slot="threat-model-node"
      onClick={onSelect}
      aria-pressed={selected}
      style={{ left: origin.x, top: origin.y, width: NODE_W, height: NODE_H }}
      className={cn(
        tmNodeBtn,
        selected && "ring-2 ring-trail-strong",
        active && !selected && "ring-2 ring-trail-strong/55",
      )}
    >
      <span className="flex w-full items-center gap-2 border-b border-border/60 pb-2">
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
        piiTag={piiTag}
        tags={(node.tags ?? []).slice(0, 2)}
        riskCount={riskCount}
        riskLevel={riskLevel}
        flowCount={flowCount}
      />
    </button>
  );
}
