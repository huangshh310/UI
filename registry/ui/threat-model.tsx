// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { AlertTriangle, Bot, Check, Cloud, Database, Lock, User, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { type ComponentProps, type ReactNode, useEffect, useId, useMemo, useState } from "react";

export const tmRoot = "group/tm w-full font-sans text-card-foreground";

export const tmCanvasWrap = [
  "overflow-x-auto rounded-2xl bg-card/40 p-3 ring-1 ring-border/70",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
].join(" ");

export const tmBoundary = [
  "pointer-events-none absolute rounded-2xl bg-muted/55 ring-1 ring-border/75",
  "group-data-[surface=classic]/tm:bg-transparent group-data-[surface=classic]/tm:ring-0 group-data-[surface=classic]/tm:border group-data-[surface=classic]/tm:border-dashed group-data-[surface=classic]/tm:border-border",
].join(" ");

export const tmNodeBtn = [
  "m-0 absolute flex flex-col gap-2 rounded-xl border-0 bg-card p-2.5 text-start font-sans text-card-foreground",
  "ring-1 ring-border shadow-xs transition-[box-shadow,background-color] cursor-pointer appearance-none hover:ring-ring/60",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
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

/** 组件数据模型：由使用者提供，或经 adapter 从自有接口数据转换 */
export interface ThreatModelData {
  nodes: readonly ThreatNode[];
  boundaries: readonly ThreatBoundary[];
  flows: readonly ThreatFlow[];
  /** 可选演示回放流 ID 序列 */
  trace?: readonly string[];
}

export type ThreatModelSelection =
  { type: "node"; id: string } | { type: "flow"; id: string } | null;

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface ThreatModelLabels extends DataStateLabels {
  defaultTitle: string;
  externalBoundary: string;
  encrypted: string;
  plaintext: string;
  piiRedacted: string;
  piiRaw: string;
  regularData: string;
  piiTag: string;
  riskHigh: string;
  riskMedium: string;
  resolveAction: string;
  resolvedPrefix: (title: string) => string;
  closeDetail: string;
  nodeBoundaryMeta: (boundary: string, receivesPii: boolean) => string;
  flowMeta: (
    label: string,
    fromZone: string,
    toZone: string,
    encrypted: string,
    dataDesc: string,
  ) => string;
  flowAriaLabel: (
    fromName: string,
    toName: string,
    label: string,
    riskLabel: string | null,
  ) => string;
}

export interface ThreatModelBaseProps
  extends Omit<ComponentProps<"article">, "children" | "title">, DataStatusProps {
  /** 面板标题，同时作为区域可访问名称，非成功态下保持可见 */
  title?: ReactNode;
  /** 画布横向滚动区域的无障碍名称 */
  canvasLabel?: string;
  /** 数据流轮播节拍（毫秒） */
  pace?: number;
  /** 外观风格 */
  surface?: ThreatModelSurface;
  /** 受控的当前选中节点或数据流 */
  selection?: ThreatModelSelection;
  /** 非受控的初始选中项 */
  defaultSelection?: ThreatModelSelection;
  /** 切换选中节点或数据流时触发 */
  onSelectionChange?: (selection: ThreatModelSelection) => void;
  /** 受控的已处置风险流 ID 列表 */
  resolvedIds?: readonly string[];
  /** 非受控的初始已处置风险流 ID 列表 */
  defaultResolvedIds?: readonly string[];
  /** 已处置风险流列表变更时触发 */
  onResolvedIdsChange?: (ids: string[]) => void;
  /** 点击「标记已修复」时回调；未提供时不渲染该动作按钮 */
  onResolve?: (flowId: string, flow: ThreatFlow) => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<ThreatModelLabels>;
}

export type ThreatModelProps<TSource = ThreatModelData> = ThreatModelBaseProps &
  DataSourceProps<ThreatModelData, TSource>;
function findBoundaryLabel(
  nodeId: string,
  boundaries: readonly ThreatBoundary[],
  fallback: string,
): string {
  return boundaries.find((b) => b.nodes.includes(nodeId))?.label ?? fallback;
}

function formatFlowMeta(
  flow: ThreatFlow,
  fromZone: string,
  toZone: string,
  labels: ThreatModelLabels,
): string {
  const enc = flow.encrypted === false ? labels.plaintext : labels.encrypted;
  const pii =
    flow.data === "pii" ? (flow.redacted ? labels.piiRedacted : labels.piiRaw) : labels.regularData;
  return labels.flowMeta(flow.label, fromZone, toZone, enc, pii);
}

function RiskCallout(props: {
  flow: ThreatFlow;
  risk: ThreatRisk;
  resolved: boolean;
  labels: ThreatModelLabels;
  onResolve?: (flowId: string, flow: ThreatFlow) => void;
}) {
  const { flow, risk, resolved, labels, onResolve } = props;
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
          <span>{resolved ? labels.resolvedPrefix(risk.title) : risk.title}</span>
        </p>
        {risk.fix && !resolved && (
          <p className="m-0 mt-0.5 text-[11.5px] text-muted-foreground">{risk.fix}</p>
        )}
      </div>
      {!resolved && onResolve && (
        <button
          type="button"
          onClick={() => onResolve(flow.id, flow)}
          className="m-0 shrink-0 cursor-pointer appearance-none rounded-lg border-0 bg-card px-2.5 py-1 text-xs font-medium text-card-foreground ring-1 ring-border shadow-2xs transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {labels.resolveAction}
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
  labels: ThreatModelLabels;
  onOpenFlow: (flowId: string) => void;
  onClose: () => void;
}) {
  const { node, boundaries, flows, nodeMap, labels, onOpenFlow, onClose } = props;
  const related = flows.filter((f) => f.from === node.id || f.to === node.id);
  const receivesPii = flows.some((f) => f.to === node.id && f.data === "pii");
  const boundary = findBoundaryLabel(node.id, boundaries, labels.externalBoundary);

  return (
    <div data-slot="threat-model-detail" className={tmDetailCard}>
      <div className="flex items-start justify-between gap-2 group-data-[surface=classic]/tm:px-1.5 group-data-[surface=classic]/tm:pb-2">
        <div>
          <p className="m-0 text-xs font-semibold text-card-foreground">{node.name}</p>
          <p className="m-0 text-[11.5px] text-muted-foreground">
            {labels.nodeBoundaryMeta(boundary, receivesPii)}
          </p>
        </div>
        <button
          type="button"
          aria-label={labels.closeDetail}
          onClick={onClose}
          className="m-0 inline-flex h-6 w-6 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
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
            className="m-0 flex cursor-pointer appearance-none items-center justify-between gap-2 rounded-lg border-0 bg-muted/50 px-2.5 py-1.5 text-start text-xs text-card-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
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
  labels: ThreatModelLabels;
  onResolve?: (flowId: string, flow: ThreatFlow) => void;
  onClose: () => void;
}) {
  const { flow, boundaries, nodeMap, resolved, labels, onResolve, onClose } = props;
  const fromName = nodeMap.get(flow.from)?.name ?? flow.from;
  const toName = nodeMap.get(flow.to)?.name ?? flow.to;
  const meta = formatFlowMeta(
    flow,
    findBoundaryLabel(flow.from, boundaries, labels.externalBoundary),
    findBoundaryLabel(flow.to, boundaries, labels.externalBoundary),
    labels,
  );

  return (
    <div data-slot="threat-model-detail" className={tmDetailCard}>
      <div className="flex items-start justify-between gap-2 group-data-[surface=classic]/tm:px-1.5 group-data-[surface=classic]/tm:pb-2">
        <div>
          <p dir="ltr" className="m-0 text-xs font-semibold text-card-foreground">
            {fromName} → {toName}
          </p>
          <p className="m-0 text-[11.5px] text-muted-foreground">{meta}</p>
        </div>
        <button
          type="button"
          aria-label={labels.closeDetail}
          onClick={onClose}
          className="m-0 inline-flex h-6 w-6 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <X size={13} />
        </button>
      </div>
      {flow.risk && (
        <RiskCallout
          flow={flow}
          risk={flow.risk}
          resolved={resolved}
          labels={labels}
          onResolve={onResolve}
        />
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

function FlowEdgeLayer(props: FlowEdgeLayerProps) {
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

function ThreatNodeCard(props: ThreatNodeCardProps) {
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
export const DEFAULT_THREAT_MODEL_LABELS: ThreatModelLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无威胁模型数据",
  defaultTitle: "威胁模型",
  externalBoundary: "外部边界",
  encrypted: "已加密",
  plaintext: "明文传输",
  piiRedacted: "PII 已脱敏",
  piiRaw: "原样传输 PII",
  regularData: "常规数据",
  piiTag: "PII",
  riskHigh: "高风险",
  riskMedium: "中风险",
  resolveAction: "标记已修复",
  resolvedPrefix: (title) => `已标记修复：${title}`,
  closeDetail: "关闭详情",
  nodeBoundaryMeta: (boundary, receivesPii) =>
    `信任边界：${boundary} · 个人数据：${receivesPii ? "接收 PII" : "未直接接收"}`,
  flowMeta: (label, fromZone, toZone, encrypted, dataDesc) =>
    `${label} · 边界：${fromZone} → ${toZone} · ${encrypted} · ${dataDesc}`,
  flowAriaLabel: (fromName, toName, label, riskLabel) =>
    `${fromName} 到 ${toName}，${label}${riskLabel ? `，${riskLabel}` : ""}`,
};

export function summarizeNodeStats(
  nodeId: string,
  flows: readonly ThreatFlow[],
  resolved: ReadonlySet<string>,
) {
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
