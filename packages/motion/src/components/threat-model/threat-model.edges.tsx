"use client";

import { cn } from "@matt-ui/utils";
import { AlertTriangle, Lock } from "lucide-react";
import { motion } from "motion/react";
import { NODE_H, NODE_W, nodeOrigin, type Point } from "./threat-model.graph.js";
import type { ThreatFlow, ThreatModelLabels, ThreatNode } from "./threat-model.types.js";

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
  labels: ThreatModelLabels;
  onSelect: () => void;
}) {
  const { flow, fromName, toName, mid, riskLevel, selected, labels, onSelect } = props;
  const riskLabel =
    riskLevel === "high" ? labels.riskHigh : riskLevel === "medium" ? labels.riskMedium : null;
  const tone =
    riskLevel === "high"
      ? "bg-card text-destructive ring-1 ring-destructive/45"
      : riskLevel === "medium"
        ? "bg-card text-warning ring-1 ring-warning/45"
        : "bg-card text-muted-foreground ring-1 ring-border";

  return (
    <button
      type="button"
      data-slot="threat-model-flow"
      title={`${fromName} → ${toName}：${flow.label}`}
      aria-label={labels.flowAriaLabel(fromName, toName, flow.label, riskLabel)}
      aria-pressed={selected}
      onClick={onSelect}
      style={{ left: mid.x - 12, top: mid.y - 12 }}
      className={cn(
        "m-0 absolute z-[3] inline-flex h-6 w-6 cursor-pointer appearance-none items-center justify-center rounded-md border-0 p-0 shadow-xs transition-transform hover:scale-105",
        "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
        tone,
        selected && "ring-2 ring-trail-strong",
      )}
    >
      {riskLevel ? <AlertTriangle size={12} /> : <Lock size={11} />}
    </button>
  );
}

function orthogonalFlowPath(start: Point, end: Point, mid: Point): string {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  if (Math.abs(dx) < 2 || Math.abs(dy) < 2) return `M ${start.x} ${start.y} L ${end.x} ${end.y}`;
  const r = Math.min(10, Math.abs(dx) / 4, Math.abs(dy) / 2);
  const sx = dx > 0 ? 1 : -1;
  const sy = dy > 0 ? 1 : -1;
  return [
    `M ${start.x} ${start.y}`,
    `L ${mid.x - sx * r} ${start.y}`,
    `Q ${mid.x} ${start.y} ${mid.x} ${start.y + sy * r}`,
    `L ${mid.x} ${end.y - sy * r}`,
    `Q ${mid.x} ${end.y} ${mid.x + sx * r} ${end.y}`,
    `L ${end.x} ${end.y}`,
  ].join(" ");
}

function resolveEdgeStroke(riskLevel: "high" | "medium" | null, active: boolean): string {
  if (riskLevel === "high") return "var(--ui-destructive)";
  if (riskLevel === "medium") return "var(--ui-warning)";
  return active ? "var(--ui-trail-strong)" : "var(--ui-trail)";
}

function EdgeEndpointDot({ pt, stroke }: { pt: Point; stroke: string }) {
  return (
    <circle cx={pt.x} cy={pt.y} r="3" fill="var(--ui-card)" stroke={stroke} strokeWidth="1.5" />
  );
}

function FlowEdgeSvgItem({
  geo,
  riskLevel,
  isActive,
  reduced,
}: {
  geo: ReturnType<typeof flowEndpoints>;
  riskLevel: "high" | "medium" | null;
  isActive: boolean;
  reduced: boolean;
}) {
  const stroke = resolveEdgeStroke(riskLevel, isActive);
  const d = orthogonalFlowPath(geo.start, geo.end, geo.mid);
  return (
    <g>
      <path
        d={d}
        fill="none"
        stroke={stroke}
        strokeWidth={isActive ? 2 : 1.25}
        opacity={isActive ? 0.95 : 0.42}
        className="transition-[stroke-width,opacity] duration-(--ui-duration-normal)"
      />
      {isActive && !reduced && (
        <motion.path
          d={d}
          fill="none"
          stroke={stroke}
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeDasharray="18 240"
          initial={{ strokeDashoffset: 258 }}
          animate={{ strokeDashoffset: 0 }}
          transition={{ duration: 1.25, repeat: Infinity, ease: "linear" }}
        />
      )}
      <EdgeEndpointDot pt={geo.start} stroke={stroke} />
      <EdgeEndpointDot pt={geo.end} stroke={stroke} />
    </g>
  );
}

interface FlowEdgeLayerProps {
  flows: readonly ThreatFlow[];
  nodeMap: Map<string, ThreatNode>;
  resolvedIds: ReadonlySet<string>;
  activeFlowId: string | null;
  selectedFlowId: string | null;
  canvas: { width: number; height: number };
  reduced: boolean;
  labels: ThreatModelLabels;
  onSelectFlow: (id: string) => void;
}

function buildEdgeItems(
  flows: readonly ThreatFlow[],
  nodeMap: Map<string, ThreatNode>,
  resolvedIds: ReadonlySet<string>,
) {
  return flows
    .map((flow) => {
      const from = nodeMap.get(flow.from);
      const to = nodeMap.get(flow.to);
      if (!from || !to) return null;
      const riskLevel = flow.risk && !resolvedIds.has(flow.id) ? flow.risk.level : null;
      return { flow, from, to, geo: flowEndpoints(from, to), riskLevel };
    })
    .filter((v): v is NonNullable<typeof v> => v !== null);
}

export function FlowEdgeLayer(props: FlowEdgeLayerProps) {
  const { flows, nodeMap, resolvedIds, activeFlowId, selectedFlowId, canvas, reduced, labels } =
    props;
  const items = buildEdgeItems(flows, nodeMap, resolvedIds);

  return (
    <>
      <svg
        aria-hidden="true"
        width={canvas.width}
        height={canvas.height}
        className="pointer-events-none absolute inset-0"
      >
        {items.map(({ flow, geo, riskLevel }) => (
          <FlowEdgeSvgItem
            key={flow.id}
            geo={geo}
            isActive={activeFlowId === flow.id || selectedFlowId === flow.id}
            riskLevel={riskLevel}
            reduced={reduced}
          />
        ))}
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
          labels={labels}
          onSelect={() => props.onSelectFlow(flow.id)}
        />
      ))}
    </>
  );
}
