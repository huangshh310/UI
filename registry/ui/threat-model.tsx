// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { AlertTriangle, Bot, Check, Cloud, Database, Lock, User, X } from "lucide-react";
import { motion } from "motion/react";
import { type ComponentProps, useEffect, useMemo, useState, useSyncExternalStore } from "react";

export const tmRoot = "group/tm w-full font-sans text-card-foreground";

export const tmCanvasWrap = [
  "overflow-x-auto rounded-2xl bg-card/40 p-3 ring-1 ring-border/70",
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
].join(" ");

export const tmBoundary = [
  "pointer-events-none absolute rounded-2xl bg-muted/55 ring-1 ring-border/75",
  "group-data-[surface=classic]/tm:bg-transparent group-data-[surface=classic]/tm:ring-0 group-data-[surface=classic]/tm:border group-data-[surface=classic]/tm:border-dashed group-data-[surface=classic]/tm:border-border",
].join(" ");

export const tmNodeBtn = [
  "m-0 absolute flex flex-col gap-2 rounded-xl border-0 bg-card p-2.5 text-start font-sans text-card-foreground",
  "ring-1 ring-border shadow-xs transition-[box-shadow,background-color] cursor-pointer appearance-none hover:ring-ring/60",
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
  "group-data-[surface=classic]/tm:rounded-2xl group-data-[surface=classic]/tm:bg-muted/80 group-data-[surface=classic]/tm:p-1.5",
].join(" ");

export const tmDetailCard = [
  "mt-3 rounded-2xl bg-card p-3.5 ring-1 ring-border shadow-xs",
  "group-data-[surface=classic]/tm:rounded-[18px] group-data-[surface=classic]/tm:bg-muted/75 group-data-[surface=classic]/tm:p-2",
].join(" ");
export type ThreatModelSurface = "clean" | "classic";
export type ThreatNodeKind = "person" | "agent" | "store" | "service";
export type ThreatDataKind = "pii" | "secret" | "internal" | "public";
export type ThreatRiskLevel = "high" | "medium";

export interface ThreatNode {
  id: string;
  name: string;
  detail?: string;
  kind: ThreatNodeKind;
  col: number;
  row: number;
  tags?: readonly string[];
}

export interface ThreatBoundary {
  id: string;
  label: string;
  nodes: readonly string[];
}

export interface ThreatRisk {
  level: ThreatRiskLevel;
  title: string;
  fix?: string;
}

export interface ThreatFlow {
  id: string;
  from: string;
  to: string;
  label: string;
  data?: ThreatDataKind;
  encrypted?: boolean;
  redacted?: boolean;
  risk?: ThreatRisk;
}

export interface ThreatModelProps extends Omit<ComponentProps<"div">, "children"> {
  name: string;
  nodes: readonly ThreatNode[];
  boundaries: readonly ThreatBoundary[];
  flows: readonly ThreatFlow[];
  trace?: readonly string[];
  pace?: number;
  onResolve?: (flowId: string) => void;
  surface?: ThreatModelSurface;
}
function findBoundaryLabel(nodeId: string, boundaries: readonly ThreatBoundary[]): string {
  return boundaries.find((b) => b.nodes.includes(nodeId))?.label ?? "外部边界";
}

function formatFlowMeta(flow: ThreatFlow, fromZone: string, toZone: string): string {
  const enc = flow.encrypted === false ? "明文传输" : "已加密";
  const pii = flow.data === "pii" ? (flow.redacted ? "PII 已脱敏" : "原样传输 PII") : "常规数据";
  return `${flow.label} · 边界：${fromZone} → ${toZone} · ${enc} · ${pii}`;
}

function RiskCallout(props: {
  flowId: string;
  risk: ThreatRisk;
  resolved: boolean;
  onResolve?: (flowId: string) => void;
}) {
  const { flowId, risk, resolved, onResolve } = props;
  const tone = resolved
    ? "bg-success/10 text-success ring-success/25"
    : risk.level === "high"
      ? "bg-destructive/10 text-destructive ring-destructive/25"
      : "bg-warning/10 text-warning ring-warning/25";

  return (
    <div
      className={cn(
        "mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs ring-1",
        tone,
      )}
    >
      <div className="min-w-0 flex-1">
        <p className="m-0 flex items-center gap-1.5 font-semibold">
          {resolved ? (
            <Check size={13} aria-hidden="true" />
          ) : (
            <AlertTriangle size={13} aria-hidden="true" />
          )}
          <span>{resolved ? `已标记修复：${risk.title}` : risk.title}</span>
        </p>
        {risk.fix && !resolved && (
          <p className="m-0 mt-0.5 text-[11.5px] text-muted-foreground">{risk.fix}</p>
        )}
      </div>
      {!resolved && onResolve && (
        <button
          type="button"
          onClick={() => onResolve(flowId)}
          className="m-0 shrink-0 cursor-pointer appearance-none rounded-lg border-0 bg-card px-2.5 py-1 text-xs font-medium text-card-foreground ring-1 ring-border shadow-2xs transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          标记已修复
        </button>
      )}
    </div>
  );
}

function NodeDetailPanel(props: {
  node: ThreatNode;
  boundaries: readonly ThreatBoundary[];
  flows: readonly ThreatFlow[];
  nodeMap: Map<string, ThreatNode>;
  onOpenFlow: (flowId: string) => void;
  onClose: () => void;
}) {
  const { node, boundaries, flows, nodeMap, onOpenFlow, onClose } = props;
  const related = flows.filter((f) => f.from === node.id || f.to === node.id);
  const receivesPii = flows.some((f) => f.to === node.id && f.data === "pii");

  return (
    <div className={tmDetailCard}>
      <div className="flex items-start justify-between gap-2 group-data-[surface=classic]/tm:px-1.5 group-data-[surface=classic]/tm:pb-2">
        <div>
          <p className="m-0 text-xs font-semibold text-card-foreground">{node.name}</p>
          <p className="m-0 text-[11.5px] text-muted-foreground">
            信任边界：{findBoundaryLabel(node.id, boundaries)} · 个人数据：
            {receivesPii ? "接收 PII" : "未直接接收"}
          </p>
        </div>
        <button
          type="button"
          aria-label="关闭详情"
          onClick={onClose}
          className="m-0 inline-flex h-6 w-6 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground hover:bg-muted"
        >
          <X size={13} />
        </button>
      </div>
      <div className="mt-2.5 flex flex-col gap-1.5 group-data-[surface=classic]/tm:rounded-xl group-data-[surface=classic]/tm:bg-card group-data-[surface=classic]/tm:p-2 group-data-[surface=classic]/tm:ring-1 group-data-[surface=classic]/tm:ring-border/75">
        {related.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => onOpenFlow(f.id)}
            className="m-0 flex cursor-pointer appearance-none items-center justify-between gap-2 rounded-lg border-0 bg-muted/50 px-2.5 py-1.5 text-start text-xs text-card-foreground transition-colors hover:bg-muted"
          >
            <span className="truncate font-medium">
              {nodeMap.get(f.from)?.name ?? f.from} → {nodeMap.get(f.to)?.name ?? f.to}
            </span>
            <span className="shrink-0 text-[11px] text-muted-foreground">{f.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function FlowDetailPanel(props: {
  flow: ThreatFlow;
  boundaries: readonly ThreatBoundary[];
  nodeMap: Map<string, ThreatNode>;
  resolved: boolean;
  onResolve?: (flowId: string) => void;
  onClose: () => void;
}) {
  const { flow, boundaries, nodeMap, resolved, onResolve, onClose } = props;
  const fromName = nodeMap.get(flow.from)?.name ?? flow.from;
  const toName = nodeMap.get(flow.to)?.name ?? flow.to;
  const meta = formatFlowMeta(
    flow,
    findBoundaryLabel(flow.from, boundaries),
    findBoundaryLabel(flow.to, boundaries),
  );

  return (
    <div className={tmDetailCard}>
      <div className="flex items-start justify-between gap-2 group-data-[surface=classic]/tm:px-1.5 group-data-[surface=classic]/tm:pb-2">
        <div>
          <p dir="ltr" className="m-0 text-xs font-semibold text-card-foreground">
            {fromName} → {toName}
          </p>
          <p className="m-0 text-[11.5px] text-muted-foreground">{meta}</p>
        </div>
        <button
          type="button"
          aria-label="关闭详情"
          onClick={onClose}
          className="m-0 inline-flex h-6 w-6 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground hover:bg-muted"
        >
          <X size={13} />
        </button>
      </div>
      {flow.risk && (
        <RiskCallout flowId={flow.id} risk={flow.risk} resolved={resolved} onResolve={onResolve} />
      )}
    </div>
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
}: {
  geo: ReturnType<typeof flowEndpoints>;
  riskLevel: "high" | "medium" | null;
  isActive: boolean;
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
        className="transition-[stroke-width,opacity] duration-200"
      />
      {isActive && (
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
  resolvedIds: Set<string>;
  activeFlowId: string | null;
  selectedFlowId: string | null;
  canvas: { width: number; height: number };
  onSelectFlow: (id: string) => void;
}

function FlowEdgeLayer(props: FlowEdgeLayerProps) {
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
        {items.map(({ flow, geo, riskLevel }) => (
          <FlowEdgeSvgItem
            key={flow.id}
            geo={geo}
            isActive={activeFlowId === flow.id || selectedFlowId === flow.id}
            riskLevel={riskLevel}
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
          onSelect={() => onSelectFlow(flow.id)}
        />
      ))}
    </>
  );
}
const NODE_W = 160;
const NODE_H = 84;
const COL_GAP = 72;
const ROW_GAP = 32;
const PAD_X = 20;
const PAD_Y = 42;

interface Point {
  x: number;
  y: number;
}

function nodeOrigin(node: ThreatNode): Point {
  return {
    x: PAD_X + node.col * (NODE_W + COL_GAP),
    y: PAD_Y + node.row * (NODE_H + ROW_GAP),
  };
}

function computeCanvasSize(nodes: readonly ThreatNode[]) {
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

function BoundaryBox(props: { boundary: ThreatBoundary; nodeMap: Map<string, ThreatNode> }) {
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

function ThreatNodeCard(props: ThreatNodeCardProps) {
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
        tags={(node.tags ?? []).slice(0, 2)}
        riskCount={riskCount}
        riskLevel={riskLevel}
        flowCount={flowCount}
      />
    </button>
  );
}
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
