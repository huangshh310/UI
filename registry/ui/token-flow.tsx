// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { X } from "lucide-react";
import { type ComponentProps, useId, useMemo, useState } from "react";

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

interface NodeSummary {
  id: string;
  label: string;
  tokens: number;
  cost: number;
  share: number;
  color: string;
  price?: number;
}

function addAmount(map: Map<string, number>, key: string, delta: number) {
  map.set(key, (map.get(key) ?? 0) + delta);
}

function aggregateFlowData(
  sources: readonly TokenSource[],
  models: readonly TokenModel[],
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

  const totalTokens = Math.max(
    1,
    sources.reduce((sum, s) => sum + (tokMap.get(s.id) ?? 0), 0),
  );
  const totalCost = sources.reduce((sum, s) => sum + (costMap.get(s.id) ?? 0), 0);
  const mapNode = (id: string, label: string, color: string, price?: number): NodeSummary => {
    const tokens = tokMap.get(id) ?? 0;
    const cost = costMap.get(id) ?? 0;
    return {
      id,
      label,
      tokens,
      cost,
      share: Math.round((tokens / totalTokens) * 100),
      color,
      price,
    };
  };

  return {
    totalTokens,
    totalCost,
    sourceNodes: sources.map((s) => mapNode(s.id, s.label, sourceColor(s))),
    modelNodes: models.map((m) =>
      mapNode(m.id, m.label, m.color ?? "var(--ui-trail-strong)", m.price),
    ),
    outcomeNodes: outcomes.map((o) => mapNode(o.id, o.label, outcomeColor(o))),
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
      aria-pressed={selected}
      onClick={onSelect}
      style={classicAccent ? { borderLeft: `3px solid ${node.color}` } : undefined}
      className={cn(tflNodeCard, selected && "ring-2 ring-trail-strong", dimmed && "opacity-35")}
    >
      <span className="flex items-center justify-between gap-2">
        <span className="truncate font-semibold text-card-foreground">{node.label}</span>
        <span className="shrink-0 text-[10.5px] text-muted-foreground tabular-nums">
          {node.share}%
        </span>
      </span>
      <span className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground tabular-nums">
        <span>
          {primary} · {secondary}
        </span>
        {node.price !== undefined && <span>${(node.price / 1000).toFixed(4)}/1K</span>}
      </span>
      <span
        aria-hidden="true"
        className="mt-0.5 block h-1 w-full overflow-hidden rounded-full bg-muted"
      >
        <span
          style={{ width: `${Math.max(4, node.share)}%`, backgroundColor: node.color }}
          className="block h-full rounded-full"
        />
      </span>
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

function FlowColumnsGrid({
  data,
  unit,
  classic,
  selectedId,
  connectedIds,
  onToggle,
}: {
  data: ReturnType<typeof aggregateFlowData>;
  unit: TokenFlowUnit;
  classic: boolean;
  selectedId: string | null;
  connectedIds: Set<string>;
  onToggle: (id: string) => void;
}) {
  return (
    <div className="mt-3 grid grid-cols-1 gap-3 @min-[38rem]/tfl:grid-cols-3 @min-[38rem]/tfl:items-center">
      <FlowColumn
        classicAccent={classic}
        connectedIds={connectedIds}
        heading="来源"
        nodes={data.sourceNodes}
        onToggle={onToggle}
        selectedId={selectedId}
        showHeading={classic}
        unit={unit}
      />
      <FlowColumn
        classicAccent={false}
        connectedIds={connectedIds}
        heading="模型"
        nodes={data.modelNodes}
        onToggle={onToggle}
        selectedId={selectedId}
        showHeading={classic}
        unit={unit}
      />
      <FlowColumn
        classicAccent={classic}
        connectedIds={connectedIds}
        heading="结果"
        nodes={data.outcomeNodes}
        onToggle={onToggle}
        selectedId={selectedId}
        showHeading={classic}
        unit={unit}
      />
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
  const connectedIds = useMemo(
    () => collectConnected(selectedId, raw.links),
    [selectedId, raw.links],
  );
  const selectedNode = allNodes.find((n) => n.id === selectedId) ?? null;
  return { data, nameMap, connectedIds, selectedNode };
}

export function TokenFlow(raw: TokenFlowProps) {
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
        connectedIds={m.connectedIds}
        data={m.data}
        onToggle={(id) => setSelectedId((cur) => (cur === id ? null : id))}
        selectedId={selectedId}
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
