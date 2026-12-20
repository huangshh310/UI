// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import {
  Bot,
  Brain,
  CheckCircle2,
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
  "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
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

export interface TokenFlowProps extends Omit<ComponentProps<"div">, "children"> {
  sources: readonly TokenSource[];
  models: readonly TokenModel[];
  outcomes: readonly TokenOutcome[];
  links: readonly TokenLink[];
  previous?: { tokens?: number; cost?: number };
  unit?: TokenFlowUnit;
  defaultUnit?: TokenFlowUnit;
  onUnitChange?: (unit: TokenFlowUnit) => void;
  streaming?: boolean;
  title?: string;
  height?: number;
  surface?: TokenFlowSurface;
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

function sourceColor(s: TokenSource): string {
  return s.color ?? SOURCE_COLOR[s.kind ?? "agent"] ?? "var(--ui-trail-strong)";
}

function outcomeColor(o: TokenOutcome): string {
  return o.color ?? OUTCOME_COLOR[o.tone ?? "delivered"] ?? "var(--ui-kept)";
}

function formatFlowTokens(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(n >= 100_000 ? 0 : 1)}K`;
  return String(Math.round(n));
}

function formatFlowCost(n: number): string {
  return `$${n.toFixed(2)}`;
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

function aggregateFlowData(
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

function formatDeltaBadge(
  unit: TokenFlowUnit,
  totalTokens: number,
  totalCost: number,
  previous?: { tokens?: number; cost?: number },
): string | null {
  const prev = unit === "tokens" ? previous?.tokens : previous?.cost;
  if (!prev || prev <= 0) return null;
  const curr = unit === "tokens" ? totalTokens : totalCost;
  const pct = Math.round(((curr - prev) / prev) * 100);
  const sign = pct > 0 ? "+" : "";
  return `${sign}${pct}% 较上次`;
}
function UnitToggle({
  unit,
  onChange,
}: {
  unit: TokenFlowUnit;
  onChange: (next: TokenFlowUnit) => void;
}) {
  const name = useId();
  const opts: { value: TokenFlowUnit; label: string }[] = [
    { value: "tokens", label: "Tokens" },
    { value: "cost", label: "$" },
  ];
  return (
    <fieldset className="m-0 inline-flex items-center rounded-lg bg-muted p-0.5 border-0 group-data-[surface=classic]/tfl:ring-1 group-data-[surface=classic]/tfl:ring-border">
      <legend className="sr-only">计量单位</legend>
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

function ModelFamilyIcon({ label }: { label: string }) {
  const key = label.toLowerCase();
  if (key.includes("claude") || key.includes("sonnet") || key.includes("opus")) {
    return (
      <svg aria-hidden="true" className="size-3.5" viewBox="0 0 16 16">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <line
            key={deg}
            stroke="currentColor"
            strokeLinecap="round"
            strokeWidth="1.7"
            transform={`rotate(${deg} 8 8)`}
            x1="8"
            x2="8"
            y1="2.2"
            y2="5.4"
          />
        ))}
      </svg>
    );
  }
  if (key.includes("gemini") || key.includes("flash")) {
    return (
      <svg aria-hidden="true" className="size-3.5" viewBox="0 0 16 16">
        <path d="M8 1.5L9.9 6.1L14.5 8L9.9 9.9L8 14.5L6.1 9.9L1.5 8L6.1 6.1Z" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" className="size-3.5" viewBox="0 0 16 16">
      <polygon
        fill="none"
        points="8,2 13.2,5 13.2,11 8,14 2.8,11 2.8,5"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth="1.5"
      />
      <circle cx="8" cy="8" fill="currentColor" r="2" />
    </svg>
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
  return <ModelFamilyIcon label={node.label} />;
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

function NodeShareMeter({ node }: { node: NodeSummary }) {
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
        {node.price !== undefined ? `$${(node.price / 1000).toFixed(4)}/1K` : `${node.share}%`}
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
  onSelect: () => void;
}) {
  const { node, unit, classicAccent, selected, dimmed, onSelect } = props;
  const primary = unit === "tokens" ? formatFlowTokens(node.tokens) : formatFlowCost(node.cost);
  const secondary = unit === "tokens" ? formatFlowCost(node.cost) : formatFlowTokens(node.tokens);

  return (
    <button
      type="button"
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
      <NodeShareMeter node={node} />
    </button>
  );
}

function FlowLinkList({
  title,
  items,
  nameMap,
  pickId,
}: {
  title: string;
  items: readonly TokenLink[];
  nameMap: Map<string, string>;
  pickId: (l: TokenLink) => string;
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
            <span>{formatFlowTokens(l.tokens)}</span>
          </p>
        );
      })}
    </div>
  );
}

function FlowNodeDetail({
  node,
  links,
  nameMap,
  onClose,
}: {
  node: NodeSummary;
  links: readonly TokenLink[];
  nameMap: Map<string, string>;
  onClose: () => void;
}) {
  return (
    <div className="mt-3 rounded-xl bg-card p-3.5 text-xs ring-1 ring-border shadow-xs">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="m-0 font-semibold text-card-foreground">{node.label} 详情</p>
          <p className="m-0 text-[11.5px] text-muted-foreground tabular-nums">
            {formatFlowTokens(node.tokens)} tokens · {formatFlowCost(node.cost)} · 占比 {node.share}
            %
          </p>
        </div>
        <button
          type="button"
          aria-label="关闭节点详情"
          onClick={onClose}
          className="m-0 inline-flex h-6 w-6 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground hover:bg-muted"
        >
          <X size={13} />
        </button>
      </div>
      <div className="mt-2.5 grid grid-cols-1 gap-2 @min-[28rem]/tfl:grid-cols-2">
        <FlowLinkList
          items={links.filter((l) => l.to === node.id)}
          nameMap={nameMap}
          pickId={(l) => l.from}
          title="来源"
        />
        <FlowLinkList
          items={links.filter((l) => l.from === node.id)}
          nameMap={nameMap}
          pickId={(l) => l.to}
          title="去向"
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
            className="transition-opacity duration-200"
          />
        );
      })}
      {streaming && !reduced && ribbons.length > 0 && (
        <SankeyWaveBand height={size.height} uid={uid} width={size.width} />
      )}
    </svg>
  );
}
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
