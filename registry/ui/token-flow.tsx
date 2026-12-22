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
import {
  Bot,
  Brain,
  CheckCircle2,
  Cpu,
  FileText,
  RefreshCw,
  Settings2,
  User,
  Wrench,
  X,
  XCircle,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type ReactNode,
  type RefObject,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const tflRoot = "group/tfl @container/tfl w-full font-sans text-card-foreground";

export const tflNodeCard = [
  "m-0 flex w-full cursor-pointer appearance-none flex-col gap-1 rounded-xl border-0 bg-card p-2.5 text-start font-sans text-xs",
  "ring-1 ring-border shadow-2xs transition-[opacity,box-shadow] hover:ring-ring/60",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
].join(" ");
export type TokenFlowSurface = "clean" | "classic";
export type TokenFlowUnit = "tokens" | "cost";
export type TokenSourceKind = "system" | "user" | "agent" | "tool" | "file" | "memory";
export type TokenOutcomeTone = "delivered" | "retried" | "wasted";

export interface TokenSource {
  id: string;
  label: string;
  kind?: TokenSourceKind;
  color?: string;
}

export interface TokenModel {
  id: string;
  label: string;
  price?: number;
  color?: string;
}

export interface TokenOutcome {
  id: string;
  label: string;
  tone?: TokenOutcomeTone;
  color?: string;
}

export interface TokenLink {
  from: string;
  to: string;
  tokens: number;
  cost?: number;
}

/** 组件数据模型：由使用者提供，或经 adapter 从自有接口数据转换 */
export interface TokenFlowData {
  sources: readonly TokenSource[];
  models: readonly TokenModel[];
  outcomes: readonly TokenOutcome[];
  links: readonly TokenLink[];
  previous?: { tokens?: number; cost?: number };
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface TokenFlowLabels extends DataStateLabels {
  defaultTitle: string;
  unitGroup: string;
  unitTokens: string;
  unitCost: string;
  tokensSuffix: string;
  columnSources: string;
  columnModels: string;
  columnOutcomes: string;
  deltaCompare: (signedPct: string) => string;
  nodeDetailTitle: (label: string) => string;
  nodeShare: (share: number) => string;
  closeDetail: string;
  inboundHeading: string;
  outboundHeading: string;
  pricePerThousand: (price: number) => string;
}

export interface TokenFlowBaseProps
  extends Omit<ComponentProps<"article">, "children" | "title">, DataStatusProps {
  /** 面板标题，非成功态下保持可见 */
  title?: ReactNode;
  /** 受控统计口径 */
  unit?: TokenFlowUnit;
  /** 非受控初始统计口径 */
  defaultUnit?: TokenFlowUnit;
  /** 切换统计口径时触发 */
  onUnitChange?: (unit: TokenFlowUnit) => void;
  /** 受控当前选中节点 ID */
  selectedNodeId?: string | null;
  /** 非受控初始选中节点 ID */
  defaultSelectedNodeId?: string | null;
  /** 点击节点切换选中状态时触发 */
  onSelectedNodeIdChange?: (nodeId: string | null) => void;
  /** 是否开启流式动效光带 */
  streaming?: boolean;
  /** 外观风格 */
  surface?: TokenFlowSurface;
  /** 覆盖 Token 数量与费用的格式化展示 */
  formatValue?: (value: number, unit: TokenFlowUnit) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<TokenFlowLabels>;
}

export type TokenFlowProps<TSource = TokenFlowData> = TokenFlowBaseProps &
  DataSourceProps<TokenFlowData, TSource>;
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

function FlowHeader(props: {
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

interface FlowColumnsGridProps {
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

function FlowColumnsGrid(p: FlowColumnsGridProps) {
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
const SOURCE_COLOR: Record<string, string> = {
  system: "var(--ui-context-file)",
  user: "var(--ui-context-user)",
  agent: "var(--ui-trail-strong)",
  tool: "var(--ui-context-tool)",
  file: "var(--ui-context-tools)",
  memory: "var(--ui-trail)",
};

const OUTCOME_COLOR: Record<string, string> = {
  delivered: "var(--ui-kept)",
  retried: "var(--ui-conflict)",
  wasted: "var(--ui-destructive)",
};

export const DEFAULT_TOKEN_FLOW_LABELS: TokenFlowLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无 Token 流向数据",
  defaultTitle: "Token 流向",
  unitGroup: "计量单位",
  unitTokens: "Tokens",
  unitCost: "$",
  tokensSuffix: "tokens",
  columnSources: "来源",
  columnModels: "模型",
  columnOutcomes: "结果",
  deltaCompare: (signedPct) => `${signedPct}% 较上次`,
  nodeDetailTitle: (label) => `${label} 详情`,
  nodeShare: (share) => `占比 ${share}%`,
  closeDetail: "关闭节点详情",
  inboundHeading: "来源",
  outboundHeading: "去向",
  pricePerThousand: (price) => `$${(price / 1000).toFixed(4)}/1K`,
};

function sourceColor(s: TokenSource): string {
  return s.color ?? SOURCE_COLOR[s.kind ?? "agent"] ?? "var(--ui-trail-strong)";
}

function outcomeColor(o: TokenOutcome): string {
  return o.color ?? OUTCOME_COLOR[o.tone ?? "delivered"] ?? "var(--ui-kept)";
}

export function formatFlowTokens(n: number): string {
  const safe = Math.max(0, Number.isFinite(n) ? n : 0);
  if (safe >= 1_000_000) return `${(safe / 1_000_000).toFixed(1)}M`;
  if (safe >= 1_000) return `${(safe / 1_000).toFixed(safe >= 100_000 ? 0 : 1)}K`;
  return String(Math.round(safe));
}

export function formatFlowCost(n: number): string {
  const safe = Math.max(0, Number.isFinite(n) ? n : 0);
  return `$${new Intl.NumberFormat(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safe)}`;
}

export function defaultFormatFlowValue(value: number, unit: TokenFlowUnit): string {
  return unit === "cost" ? formatFlowCost(value) : formatFlowTokens(value);
}

interface OutcomeSlice {
  color: string;
  pct: number;
}

interface NodeSummary {
  id: string;
  label: string;
  tokens: number;
  cost: number;
  share: number;
  color: string;
  kind?: string;
  tone?: string;
  price?: number;
  slices?: OutcomeSlice[];
}

function addAmount(map: Map<string, number>, key: string, delta: number) {
  map.set(key, (map.get(key) ?? 0) + delta);
}

function tallyLinkAmounts(
  sources: readonly TokenSource[],
  outcomes: readonly TokenOutcome[],
  links: readonly TokenLink[],
) {
  const srcIds = new Set(sources.map((s) => s.id));
  const outIds = new Set(outcomes.map((o) => o.id));
  const tokMap = new Map<string, number>();
  const costMap = new Map<string, number>();

  for (const link of links) {
    const cost = link.cost ?? 0;
    if (srcIds.has(link.from)) {
      addAmount(tokMap, link.from, link.tokens);
      addAmount(costMap, link.from, cost);
      addAmount(tokMap, link.to, link.tokens);
      addAmount(costMap, link.to, cost);
    } else if (outIds.has(link.to)) {
      addAmount(tokMap, link.to, link.tokens);
      addAmount(costMap, link.to, cost);
    }
  }
  return { outIds, tokMap, costMap };
}

function buildModelSlices(
  modelId: string,
  links: readonly TokenLink[],
  outIds: Set<string>,
  outcomeColorMap: Map<string, string>,
): OutcomeSlice[] | undefined {
  const outgoing = links.filter((l) => l.from === modelId && outIds.has(l.to));
  if (outgoing.length === 0) return undefined;
  const outSum = Math.max(
    1,
    outgoing.reduce((sum, l) => sum + l.tokens, 0),
  );
  return outgoing.map((l) => ({
    color: outcomeColorMap.get(l.to) ?? "var(--ui-kept)",
    pct: Math.max(4, Math.round((l.tokens / outSum) * 100)),
  }));
}

export function aggregateFlowData(
  sources: readonly TokenSource[],
  models: readonly TokenModel[],
  outcomes: readonly TokenOutcome[],
  links: readonly TokenLink[],
) {
  const { outIds, tokMap, costMap } = tallyLinkAmounts(sources, outcomes, links);
  const totalTokens = Math.max(
    1,
    sources.reduce((sum, s) => sum + (tokMap.get(s.id) ?? 0), 0),
  );
  const totalCost = sources.reduce((sum, s) => sum + (costMap.get(s.id) ?? 0), 0);
  const outcomeColorMap = new Map(outcomes.map((o) => [o.id, outcomeColor(o)]));
  const toNode = (
    id: string,
    label: string,
    color: string,
    extra?: Partial<Pick<NodeSummary, "kind" | "tone" | "price" | "slices">>,
  ): NodeSummary => ({
    id,
    label,
    tokens: tokMap.get(id) ?? 0,
    cost: costMap.get(id) ?? 0,
    share: Math.round(((tokMap.get(id) ?? 0) / totalTokens) * 100),
    color,
    ...extra,
  });

  return {
    totalTokens,
    totalCost,
    sourceNodes: sources.map((s) => toNode(s.id, s.label, sourceColor(s), { kind: s.kind })),
    modelNodes: models.map((m) =>
      toNode(m.id, m.label, m.color ?? "var(--ui-trail-strong)", {
        price: m.price,
        slices: buildModelSlices(m.id, links, outIds, outcomeColorMap),
      }),
    ),
    outcomeNodes: outcomes.map((o) => toNode(o.id, o.label, outcomeColor(o), { tone: o.tone })),
  };
}

export function formatDeltaBadge(
  unit: TokenFlowUnit,
  totalTokens: number,
  totalCost: number,
  labels: Pick<TokenFlowLabels, "deltaCompare">,
  previous?: { tokens?: number; cost?: number },
): string | null {
  const prev = unit === "tokens" ? previous?.tokens : previous?.cost;
  if (!prev || prev <= 0) return null;
  const curr = unit === "tokens" ? totalTokens : totalCost;
  const pct = Math.round(((curr - prev) / prev) * 100);
  const signed = `${pct > 0 ? "+" : ""}${pct}`;
  return labels.deltaCompare(signed);
}
function UnitToggle({
  unit,
  labels,
  onChange,
}: {
  unit: TokenFlowUnit;
  labels: Pick<TokenFlowLabels, "unitGroup" | "unitTokens" | "unitCost">;
  onChange: (next: TokenFlowUnit) => void;
}) {
  const name = useId();
  const opts: { value: TokenFlowUnit; label: string }[] = [
    { value: "tokens", label: labels.unitTokens },
    { value: "cost", label: labels.unitCost },
  ];
  return (
    <fieldset
      data-slot="token-flow-unit-toggle"
      className="m-0 inline-flex items-center rounded-lg border-0 bg-muted p-0.5 group-data-[surface=classic]/tfl:ring-1 group-data-[surface=classic]/tfl:ring-border"
    >
      <legend className="sr-only">{labels.unitGroup}</legend>
      {opts.map((opt) => {
        const active = unit === opt.value;
        return (
          <label
            key={opt.value}
            className={cn(
              "relative cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
              active
                ? "bg-card text-card-foreground shadow-2xs"
                : "text-muted-foreground hover:text-card-foreground",
            )}
          >
            <input
              type="radio"
              name={name}
              value={opt.value}
              checked={active}
              onChange={() => onChange(opt.value)}
              className="absolute inset-0 m-0 cursor-pointer opacity-0"
            />
            {opt.label}
          </label>
        );
      })}
    </fieldset>
  );
}

function resolveFlowIcon(node: NodeSummary) {
  if (node.tone === "delivered") return <CheckCircle2 size={13} />;
  if (node.tone === "retried") return <RefreshCw size={13} />;
  if (node.tone === "wasted") return <XCircle size={13} />;
  if (node.kind === "system") return <Settings2 size={13} />;
  if (node.kind === "user") return <User size={13} />;
  if (node.kind === "tool") return <Wrench size={13} />;
  if (node.kind === "file") return <FileText size={13} />;
  if (node.kind === "memory") return <Brain size={13} />;
  if (node.kind === "agent") return <Bot size={13} />;
  return <Cpu size={13} />;
}

function FlowNodeGlyph({ node }: { node: NodeSummary }) {
  return (
    <span
      aria-hidden="true"
      style={{
        color: node.color,
        backgroundColor: `color-mix(in oklab, ${node.color} 11%, var(--ui-card))`,
      }}
      className="inline-flex size-6 shrink-0 items-center justify-center rounded-lg ring-1 ring-border/75"
    >
      {resolveFlowIcon(node)}
    </span>
  );
}

function NodeShareMeter({
  node,
  labels,
}: {
  node: NodeSummary;
  labels: Pick<TokenFlowLabels, "pricePerThousand">;
}) {
  return (
    <span className="mt-1 flex items-center gap-2">
      <span
        aria-hidden="true"
        className="flex h-1 flex-1 gap-0.5 overflow-hidden rounded-full bg-muted"
      >
        {node.slices ? (
          node.slices.map((s, idx) => (
            <span
              key={idx}
              style={{ width: `${s.pct}%`, backgroundColor: s.color }}
              className="block h-full rounded-full"
            />
          ))
        ) : (
          <span
            style={{ width: `${Math.max(5, node.share)}%`, backgroundColor: node.color }}
            className="block h-full rounded-full"
          />
        )}
      </span>
      <span className="shrink-0 text-[10.5px] text-muted-foreground tabular-nums">
        {node.price !== undefined ? labels.pricePerThousand(node.price) : `${node.share}%`}
      </span>
    </span>
  );
}

function FlowNodeCard(props: {
  node: NodeSummary;
  unit: TokenFlowUnit;
  classicAccent: boolean;
  selected: boolean;
  dimmed: boolean;
  formatValue: (value: number, unit: TokenFlowUnit) => string;
  labels: Pick<TokenFlowLabels, "pricePerThousand">;
  onSelect: () => void;
}) {
  const { node, unit, classicAccent, selected, dimmed, formatValue, labels, onSelect } = props;
  const primary =
    unit === "tokens" ? formatValue(node.tokens, "tokens") : formatValue(node.cost, "cost");
  const secondary =
    unit === "tokens" ? formatValue(node.cost, "cost") : formatValue(node.tokens, "tokens");

  return (
    <button
      type="button"
      data-slot="token-flow-node"
      data-tf-node={node.id}
      aria-pressed={selected}
      onClick={onSelect}
      style={classicAccent ? { borderLeft: `3px solid ${node.color}` } : undefined}
      className={cn(
        tflNodeCard,
        "relative z-[1]",
        selected && "ring-2 ring-trail-strong",
        dimmed && "opacity-35",
      )}
    >
      <span className="flex items-center gap-2">
        <FlowNodeGlyph node={node} />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate font-semibold text-card-foreground">{node.label}</span>
          <span className="truncate text-[11px] text-muted-foreground tabular-nums">
            {primary} · {secondary}
          </span>
        </span>
      </span>
      <NodeShareMeter node={node} labels={labels} />
    </button>
  );
}

function FlowLinkList({
  title,
  items,
  nameMap,
  pickId,
  formatValue,
}: {
  title: string;
  items: readonly TokenLink[];
  nameMap: Map<string, string>;
  pickId: (l: TokenLink) => string;
  formatValue: (value: number, unit: TokenFlowUnit) => string;
}) {
  if (items.length === 0) return null;
  return (
    <div className="rounded-lg bg-muted/50 p-2">
      <p className="m-0 mb-1 text-[10.5px] font-semibold text-muted-foreground">{title}</p>
      {items.slice(0, 4).map((l) => {
        const peer = pickId(l);
        return (
          <p
            key={`${l.from}-${l.to}`}
            className="m-0 flex justify-between text-[11.5px] tabular-nums"
          >
            <span className="truncate">{nameMap.get(peer) ?? peer}</span>
            <span>{formatValue(l.tokens, "tokens")}</span>
          </p>
        );
      })}
    </div>
  );
}

function FlowDetailHeader({
  node,
  formatValue,
  labels,
  onClose,
}: {
  node: NodeSummary;
  formatValue: (value: number, unit: TokenFlowUnit) => string;
  labels: TokenFlowLabels;
  onClose: () => void;
}) {
  return (
    <div className="flex items-start justify-between gap-2">
      <div>
        <p className="m-0 font-semibold text-card-foreground">
          {labels.nodeDetailTitle(node.label)}
        </p>
        <p className="m-0 text-[11.5px] text-muted-foreground tabular-nums">
          {formatValue(node.tokens, "tokens")} {labels.tokensSuffix} ·{" "}
          {formatValue(node.cost, "cost")} · {labels.nodeShare(node.share)}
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
  );
}

function FlowNodeDetail({
  node,
  links,
  nameMap,
  formatValue,
  labels,
  onClose,
}: {
  node: NodeSummary;
  links: readonly TokenLink[];
  nameMap: Map<string, string>;
  formatValue: (value: number, unit: TokenFlowUnit) => string;
  labels: TokenFlowLabels;
  onClose: () => void;
}) {
  return (
    <div
      data-slot="token-flow-detail"
      className="mt-3 rounded-xl bg-card p-3.5 text-xs ring-1 ring-border shadow-xs"
    >
      <FlowDetailHeader node={node} formatValue={formatValue} labels={labels} onClose={onClose} />
      <div className="mt-2.5 grid grid-cols-1 gap-2 @min-[28rem]/tfl:grid-cols-2">
        <FlowLinkList
          items={links.filter((l) => l.to === node.id)}
          nameMap={nameMap}
          pickId={(l) => l.from}
          title={labels.inboundHeading}
          formatValue={formatValue}
        />
        <FlowLinkList
          items={links.filter((l) => l.from === node.id)}
          nameMap={nameMap}
          pickId={(l) => l.to}
          title={labels.outboundHeading}
          formatValue={formatValue}
        />
      </div>
    </div>
  );
}
interface NodeBox {
  left: number;
  right: number;
  top: number;
  bottom: number;
  height: number;
}

interface RibbonGeom {
  key: string;
  from: string;
  to: string;
  fromColor: string;
  toColor: string;
  d: string;
}

function computeLinkWeight(link: TokenLink, unit: TokenFlowUnit): number {
  return unit === "cost"
    ? Math.max(0.001, link.cost ?? link.tokens * 0.000003)
    : Math.max(1, link.tokens);
}

function tallyTotals(
  boxes: Map<string, NodeBox>,
  links: readonly TokenLink[],
  unit: TokenFlowUnit,
) {
  const outTotals = new Map<string, number>();
  const inTotals = new Map<string, number>();
  for (const l of links) {
    if (!boxes.has(l.from) || !boxes.has(l.to)) continue;
    const w = computeLinkWeight(l, unit);
    outTotals.set(l.from, (outTotals.get(l.from) ?? 0) + w);
    inTotals.set(l.to, (inTotals.get(l.to) ?? 0) + w);
  }
  return { outTotals, inTotals };
}

function ribbonPath(
  a: NodeBox,
  b: NodeBox,
  y0t: number,
  y1t: number,
  aBand: number,
  bBand: number,
) {
  const x0 = a.right;
  const x1 = b.left;
  const mx = (x0 + x1) / 2;
  return `M ${x0} ${y0t} C ${mx} ${y0t}, ${mx} ${y1t}, ${x1} ${y1t} L ${x1} ${y1t + bBand} C ${mx} ${y1t + bBand}, ${mx} ${y0t + aBand}, ${x0} ${y0t + aBand} Z`;
}

function computeRibbonBand(box: NodeBox, weight: number, total: number, offset: number) {
  const span = Math.max(12, box.height * 0.56);
  const band = Math.max(2.5, (weight / Math.max(0.001, total)) * span);
  return { y: box.top + (box.height - span) / 2 + offset, band };
}

function nextOffset(map: Map<string, number>, key: string, delta: number): number {
  const cur = map.get(key) ?? 0;
  map.set(key, cur + delta);
  return cur;
}

function buildRibbons(
  boxes: Map<string, NodeBox>,
  links: readonly TokenLink[],
  colorMap: Map<string, string>,
  unit: TokenFlowUnit,
): RibbonGeom[] {
  const { outTotals, inTotals } = tallyTotals(boxes, links, unit);
  const outOff = new Map<string, number>();
  const inOff = new Map<string, number>();
  const ribbons: RibbonGeom[] = [];

  for (const l of links) {
    const a = boxes.get(l.from);
    const b = boxes.get(l.to);
    if (!a || !b) continue;
    const w = computeLinkWeight(l, unit);
    const fromSlot = computeRibbonBand(a, w, outTotals.get(l.from) ?? w, outOff.get(l.from) ?? 0);
    const toSlot = computeRibbonBand(b, w, inTotals.get(l.to) ?? w, inOff.get(l.to) ?? 0);
    nextOffset(outOff, l.from, fromSlot.band);
    nextOffset(inOff, l.to, toSlot.band);
    ribbons.push({
      key: `${l.from}->${l.to}`,
      from: l.from,
      to: l.to,
      fromColor: colorMap.get(l.from) ?? "var(--ui-trail)",
      toColor: colorMap.get(l.to) ?? "var(--ui-kept)",
      d: ribbonPath(a, b, fromSlot.y, toSlot.y, fromSlot.band, toSlot.band),
    });
  }
  return ribbons;
}

function useMeasuredBoxes(containerRef: RefObject<HTMLDivElement | null>) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [boxes, setBoxes] = useState<Map<string, NodeBox>>(() => new Map());

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const measure = () => {
      const rootRect = el.getBoundingClientRect();
      const next = new Map<string, NodeBox>();
      el.querySelectorAll<HTMLElement>("[data-tf-node]").forEach((node) => {
        const id = node.dataset.tfNode;
        if (!id) return;
        const r = node.getBoundingClientRect();
        next.set(id, {
          left: r.left - rootRect.left,
          right: r.right - rootRect.left,
          top: r.top - rootRect.top,
          bottom: r.bottom - rootRect.top,
          height: r.height,
        });
      });
      setSize({ width: rootRect.width, height: rootRect.height });
      setBoxes(next);
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [containerRef]);

  return { size, boxes };
}

function RibbonDefs({ uid, ribbons }: { uid: string; ribbons: readonly RibbonGeom[] }) {
  return (
    <defs>
      {ribbons.map((r, i) => (
        <linearGradient key={r.key} id={`${uid}-g-${i}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={r.fromColor} />
          <stop offset="100%" stopColor={r.toColor} />
        </linearGradient>
      ))}
      <linearGradient id={`${uid}-wave`} x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="white" stopOpacity="0" />
        <stop offset="50%" stopColor="white" stopOpacity="0.48" />
        <stop offset="100%" stopColor="white" stopOpacity="0" />
      </linearGradient>
      <clipPath id={`${uid}-clip`}>
        {ribbons.map((r) => (
          <path key={r.key} d={r.d} />
        ))}
      </clipPath>
    </defs>
  );
}

function SankeyWaveBand({ uid, width, height }: { uid: string; width: number; height: number }) {
  return (
    <g clipPath={`url(#${uid}-clip)`}>
      <motion.rect
        x={0}
        y={0}
        width={width * 0.28}
        height={height}
        fill={`url(#${uid}-wave)`}
        initial={{ x: -width * 0.3 }}
        animate={{ x: width * 1.15 }}
        transition={{ duration: 2.6, repeat: Infinity, ease: "linear" }}
      />
    </g>
  );
}

function SankeyRibbonLayer({
  containerRef,
  links,
  colorMap,
  unit,
  selectedId,
  streaming,
  reduced,
}: {
  containerRef: RefObject<HTMLDivElement | null>;
  links: readonly TokenLink[];
  colorMap: Map<string, string>;
  unit: TokenFlowUnit;
  selectedId: string | null;
  streaming: boolean;
  reduced: boolean;
}) {
  const uid = useId().replaceAll(":", "");
  const { size, boxes } = useMeasuredBoxes(containerRef);
  if (size.width < 10 || size.height < 10) return null;
  const ribbons = buildRibbons(boxes, links, colorMap, unit);

  return (
    <svg
      aria-hidden="true"
      width={size.width}
      height={size.height}
      className="pointer-events-none absolute inset-0 hidden @min-[38rem]/tfl:block"
    >
      <RibbonDefs ribbons={ribbons} uid={uid} />
      {ribbons.map((r, i) => {
        const hit = selectedId !== null && (r.from === selectedId || r.to === selectedId);
        return (
          <path
            key={r.key}
            d={r.d}
            fill={`url(#${uid}-g-${i})`}
            opacity={selectedId === null ? 0.3 : hit ? 0.65 : 0.08}
            className="transition-opacity duration-(--ui-duration-normal)"
          />
        );
      })}
      {streaming && !reduced && ribbons.length > 0 && (
        <SankeyWaveBand height={size.height} uid={uid} width={size.width} />
      )}
    </svg>
  );
}
function stripFlowProps<TSource>(raw: TokenFlowProps<TSource>) {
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
    unit: _unit,
    defaultUnit: _defaultUnit,
    onUnitChange: _onUnitChange,
    selectedNodeId: _selectedNodeId,
    defaultSelectedNodeId: _defaultSelectedNodeId,
    onSelectedNodeIdChange: _onSelectedNodeIdChange,
    streaming: _streaming,
    surface: _surface,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...rest
  } = raw;
  return rest;
}

function collectConnected(selectedId: string | null, links: readonly TokenLink[]) {
  const set = new Set<string>();
  if (!selectedId) return set;
  set.add(selectedId);
  for (const l of links) {
    if (l.from === selectedId) set.add(l.to);
    if (l.to === selectedId) set.add(l.from);
  }
  return set;
}

function isTokenFlowEmpty(data: TokenFlowData | undefined): boolean {
  if (!data) return true;
  return data.sources.length === 0 && data.models.length === 0 && data.outcomes.length === 0;
}

function useTokenFlowModel(data: TokenFlowData | undefined, selectedId: string | null) {
  const aggregated = useMemo(
    () =>
      data ? aggregateFlowData(data.sources, data.models, data.outcomes, data.links) : undefined,
    [data],
  );
  const allNodes = useMemo(
    () =>
      aggregated
        ? [...aggregated.sourceNodes, ...aggregated.modelNodes, ...aggregated.outcomeNodes]
        : [],
    [aggregated],
  );
  const nameMap = useMemo(() => new Map(allNodes.map((n) => [n.id, n.label])), [allNodes]);
  const colorMap = useMemo(() => new Map(allNodes.map((n) => [n.id, n.color])), [allNodes]);
  const connectedIds = useMemo(
    () => collectConnected(selectedId, data?.links ?? []),
    [selectedId, data?.links],
  );
  const selectedNode = allNodes.find((n) => n.id === selectedId) ?? null;
  return { aggregated, nameMap, colorMap, connectedIds, selectedNode };
}

function useFlowControls(raw: TokenFlowBaseProps) {
  const [internalUnit, setInternalUnit] = useState<TokenFlowUnit>(raw.defaultUnit ?? "tokens");
  const [internalSelected, setInternalSelected] = useState<string | null>(
    raw.defaultSelectedNodeId ?? null,
  );
  const unit = raw.unit ?? internalUnit;
  const selectedId = raw.selectedNodeId !== undefined ? raw.selectedNodeId : internalSelected;

  const setUnit = (next: TokenFlowUnit) => {
    if (raw.unit === undefined) setInternalUnit(next);
    raw.onUnitChange?.(next);
  };
  const setSelectedId = (next: string | null) => {
    if (raw.selectedNodeId === undefined) setInternalSelected(next);
    raw.onSelectedNodeIdChange?.(next);
  };
  return { unit, setUnit, selectedId, setSelectedId };
}

function buildHeaderSummary(
  status: string,
  aggregated: ReturnType<typeof aggregateFlowData> | undefined,
  unit: TokenFlowUnit,
  labels: TokenFlowLabels,
  previous: TokenFlowData["previous"],
) {
  if (status !== "success" || !aggregated) return null;
  return {
    totalTokens: aggregated.totalTokens,
    totalCost: aggregated.totalCost,
    deltaBadge: formatDeltaBadge(
      unit,
      aggregated.totalTokens,
      aggregated.totalCost,
      labels,
      previous,
    ),
  };
}

function TokenFlowContent(p: {
  adapted: TokenFlowData;
  model: ReturnType<typeof useTokenFlowModel>;
  classic: boolean;
  unit: TokenFlowUnit;
  selectedId: string | null;
  streaming: boolean;
  reduced: boolean;
  formatValue: (value: number, unit: TokenFlowUnit) => string;
  labels: TokenFlowLabels;
  onSelect: (id: string | null) => void;
}) {
  if (!p.model.aggregated) return null;
  return (
    <>
      <FlowColumnsGrid
        classic={p.classic}
        colorMap={p.model.colorMap}
        connectedIds={p.model.connectedIds}
        data={p.model.aggregated}
        formatValue={p.formatValue}
        labels={p.labels}
        links={p.adapted.links}
        onToggle={(id) => p.onSelect(p.selectedId === id ? null : id)}
        reduced={p.reduced}
        selectedId={p.selectedId}
        streaming={p.streaming}
        unit={p.unit}
      />
      {p.model.selectedNode && (
        <FlowNodeDetail
          formatValue={p.formatValue}
          labels={p.labels}
          links={p.adapted.links}
          nameMap={p.model.nameMap}
          node={p.model.selectedNode}
          onClose={() => p.onSelect(null)}
        />
      )}
    </>
  );
}

function TokenFlowDataRegion(p: {
  raw: TokenFlowBaseProps;
  adapted: TokenFlowData | undefined;
  status: ReturnType<typeof resolveDataStatus>;
  model: ReturnType<typeof useTokenFlowModel>;
  classic: boolean;
  unit: TokenFlowUnit;
  selectedId: string | null;
  reduced: boolean;
  formatValue: (value: number, unit: TokenFlowUnit) => string;
  labels: TokenFlowLabels;
  onSelect: (id: string | null) => void;
}) {
  return (
    <DataState
      status={p.status}
      error={p.raw.error}
      onRetry={p.raw.onRetry}
      loadingState={p.raw.loadingState}
      emptyState={p.raw.emptyState}
      errorState={p.raw.errorState}
      labels={p.labels}
      skeletonRows={4}
    >
      {p.adapted && (
        <TokenFlowContent
          adapted={p.adapted}
          model={p.model}
          classic={p.classic}
          unit={p.unit}
          selectedId={p.selectedId}
          streaming={Boolean(p.raw.streaming)}
          reduced={p.reduced}
          formatValue={p.formatValue}
          labels={p.labels}
          onSelect={p.onSelect}
        />
      )}
    </DataState>
  );
}

export function TokenFlow<TSource = TokenFlowData>(raw: TokenFlowProps<TSource>) {
  const adapted = useAdaptedData(raw);
  const status = resolveDataStatus(raw.status, isTokenFlowEmpty(adapted));
  const titleId = useId();
  const reduced = Boolean(useReducedMotion());
  const labels = useMemo(() => ({ ...DEFAULT_TOKEN_FLOW_LABELS, ...raw.labels }), [raw.labels]);
  const formatValue = raw.formatValue ?? defaultFormatFlowValue;
  const { unit, setUnit, selectedId, setSelectedId } = useFlowControls(raw);
  const surface = raw.surface ?? "clean";
  const classic = surface === "classic";
  const model = useTokenFlowModel(adapted, selectedId);
  const summary = buildHeaderSummary(status, model.aggregated, unit, labels, adapted?.previous);

  return (
    <article
      {...stripFlowProps(raw)}
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      data-slot="token-flow"
      data-surface={surface}
      data-status={status}
      className={cn(tflRoot, raw.className)}
    >
      <FlowHeader
        titleId={titleId}
        classic={classic}
        summary={summary}
        formatValue={formatValue}
        labels={labels}
        onUnitChange={setUnit}
        title={raw.title ?? labels.defaultTitle}
        unit={unit}
      />
      <TokenFlowDataRegion
        raw={raw}
        adapted={adapted}
        status={status}
        model={model}
        classic={classic}
        unit={unit}
        selectedId={selectedId}
        reduced={reduced}
        formatValue={formatValue}
        labels={labels}
        onSelect={setSelectedId}
      />
    </article>
  );
}
