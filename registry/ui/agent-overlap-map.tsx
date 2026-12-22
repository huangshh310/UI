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
  type ComponentProps,
  type ReactNode,
  type RefObject,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export const overlapStyles = {
  shell:
    "relative box-border w-full rounded-2xl bg-card p-5 font-sans text-card-foreground shadow-sm ring-1 ring-border/75 [&_*]:box-border",
  header: "flex flex-wrap items-center justify-between gap-2 pb-4",
  count:
    "inline-flex h-5 min-w-5 items-center justify-center rounded-md bg-muted px-1.5 text-[11px] font-medium tabular-nums text-muted-foreground",
  legend: "flex flex-wrap items-center gap-3 text-xs text-muted-foreground",
  chip: "relative z-10 flex h-9 w-full min-w-0 cursor-pointer items-center gap-2 rounded-xl border-0 bg-card px-3 text-left shadow-xs ring-1 ring-border/75 transition-[opacity,box-shadow,background-color] duration-(--ui-duration-normal) outline-none hover:ring-border focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  chipActive: "bg-muted/45 shadow-sm ring-foreground/25",
  badge:
    "relative z-10 inline-flex h-7 max-w-[152px] cursor-pointer items-center justify-center rounded-lg border-0 px-2.5 text-xs font-medium transition-[opacity,box-shadow,transform] duration-(--ui-duration-normal) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  footer:
    "mt-4 flex flex-wrap items-center gap-2 border-t border-border/65 pt-3 text-xs text-muted-foreground",
  dialog:
    "absolute z-30 m-0 w-[284px] max-w-[calc(100%-16px)] rounded-2xl border-0 bg-popover p-4 text-left text-xs text-popover-foreground shadow-2xl ring-1 ring-border outline-none",
} as const;

export const SEVERITY_BADGE: Record<OverlapSeverity, string> = {
  high: "bg-destructive/12 text-destructive ring-1 ring-destructive/25 hover:ring-destructive/50",
  medium: "bg-warning/15 text-warning ring-1 ring-warning/30 hover:ring-warning/55",
  low: "bg-muted text-muted-foreground ring-1 ring-border/80 hover:ring-foreground/30",
};

export const SEVERITY_BADGE_ACTIVE: Record<OverlapSeverity, string> = {
  high: "ring-destructive/65 shadow-xs",
  medium: "ring-warning/70 shadow-xs",
  low: "ring-foreground/40 shadow-xs",
};

export const SEVERITY_DOT: Record<OverlapSeverity, string> = {
  high: "bg-destructive",
  medium: "bg-warning",
  low: "bg-muted-foreground",
};

export const SEVERITY_STROKE: Record<OverlapSeverity, string> = {
  high: "var(--ui-destructive)",
  medium: "var(--ui-warning)",
  low: "var(--ui-muted-foreground)",
};
export type OverlapSeverity = "high" | "medium" | "low";

export interface OverlapPerson {
  id: string;
  name: string;
  note?: string;
}

export interface OverlapSide {
  personId: string;
  agentName: string;
  harness?: string;
}

export interface OverlapConflict {
  id: string;
  label: string;
  title: string;
  severity: OverlapSeverity;
  sides: readonly OverlapSide[];
}

export interface OverlapHarness {
  name?: string;
  logo?: ReactNode;
}

export interface AgentOverlapMapData {
  people: readonly OverlapPerson[];
  conflicts: readonly OverlapConflict[];
  harnesses?: Readonly<Record<string, OverlapHarness>>;
}

export interface AgentOverlapMapLabels extends DataStateLabels {
  defaultTitle: string;
  severityHigh: string;
  severityMedium: string;
  severityLow: string;
  noConflicts: string;
  inSyncSummary: (names: string) => string;
  agentConflictsSr: (personName: string, count: number) => string;
  conflictSr: (severity: string, title: string) => string;
}

export interface AgentOverlapMapBaseProps
  extends Omit<ComponentProps<"article">, "title" | "children">, DataStatusProps {
  selectedConflictId?: string | null;
  defaultSelectedConflictId?: string | null;
  selectedPersonId?: string | null;
  defaultSelectedPersonId?: string | null;
  highlightedConflictId?: string | null;
  defaultHighlightedConflictId?: string | null;
  onSelectConflict?: (id: string | null) => void;
  onSelectPerson?: (id: string | null) => void;
  onHighlightConflict?: (id: string | null) => void;
  height?: number;
  title?: ReactNode;
  formatValue?: (value: number) => string;
  labels?: Partial<AgentOverlapMapLabels>;
}

export type AgentOverlapMapProps<TSource = AgentOverlapMapData> = AgentOverlapMapBaseProps &
  DataSourceProps<AgentOverlapMapData, TSource>;
const PIXEL_CELLS = [
  [0, 0],
  [5, 0],
  [10, 0],
  [0, 5],
  [5, 5],
  [10, 5],
  [0, 10],
  [5, 10],
  [10, 10],
] as const;

function hashBits(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function OverlapPixelMark({ seed, hue, muted }: { seed: string; hue?: number; muted?: boolean }) {
  const bits = hashBits(seed);
  const color =
    muted || hue === undefined
      ? "var(--ui-muted-foreground)"
      : `oklch(from var(--ui-palette-blue, var(--ui-info)) l c ${hue})`;
  return (
    <svg viewBox="0 0 14 14" className="size-3.5 shrink-0" aria-hidden="true" focusable="false">
      {PIXEL_CELLS.map(([x, y], index) => {
        const col = index % 3;
        const mirrorCol = col === 2 ? 0 : col;
        const bit = (bits >> (Math.floor(index / 3) * 2 + mirrorCol)) & 1;
        const on = index === 4 || bit === 1;
        return (
          <rect
            key={`${x}-${y}`}
            x={x}
            y={y}
            width="3.2"
            height="3.2"
            rx="0.7"
            fill={color}
            opacity={on ? (muted ? 0.72 : 1) : 0.16}
          />
        );
      })}
    </svg>
  );
}
interface CurveSegment {
  key: string;
  conflictId: string;
  agentKey: string;
  severity: OverlapSeverity;
  d: string;
}

interface CurveGeom {
  width: number;
  height: number;
  segments: CurveSegment[];
}

function makeBezier(x1: number, y1: number, x2: number, y2: number): string {
  const mx = (x1 + x2) / 2;
  return `M${x1.toFixed(1)} ${y1.toFixed(1)}C${mx.toFixed(1)} ${y1.toFixed(1)},${mx.toFixed(1)} ${y2.toFixed(1)},${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

function collectRects(
  el: HTMLElement,
  selector: string,
  keyName: "overlapAgent" | "overlapConflict",
) {
  const out = new Map<string, DOMRect>();
  for (const node of el.querySelectorAll<HTMLElement>(selector)) {
    const k = node.dataset[keyName];
    if (k) out.set(k, node.getBoundingClientRect());
  }
  return out;
}

function buildSegment(
  base: DOMRect,
  cr: DOMRect,
  ar: DOMRect,
  narrow: boolean,
  conflictId: string,
  agentKey: string,
  severity: OverlapSeverity,
): CurveSegment {
  const cy = cr.top - base.top + cr.height / 2;
  const ay = ar.top - base.top + ar.height / 2;
  const isLeft = narrow || ar.left + ar.width / 2 < cr.left + cr.width / 2;
  const x1 = isLeft ? ar.right - base.left : cr.right - base.left;
  const x2 = isLeft ? cr.left - base.left : ar.left - base.left;
  return {
    key: `${conflictId}>${agentKey}`,
    conflictId,
    agentKey,
    severity,
    d: makeBezier(x1, isLeft ? ay : cy, x2, isLeft ? cy : ay),
  };
}

function measureCurves(el: HTMLElement, model: OverlapModel, narrow: boolean): CurveGeom {
  const base = el.getBoundingClientRect();
  const agentRects = collectRects(el, "[data-overlap-agent]", "overlapAgent");
  const conflictRects = collectRects(el, "[data-overlap-conflict]", "overlapConflict");
  const segments: CurveSegment[] = [];
  for (const c of model.conflicts) {
    const cr = conflictRects.get(c.id);
    if (!cr) continue;
    for (const agentKey of c.agentKeys) {
      const ar = agentRects.get(agentKey);
      if (ar) segments.push(buildSegment(base, cr, ar, narrow, c.id, agentKey, c.severity));
    }
  }
  return { width: base.width, height: base.height, segments };
}

function curveVisual(seg: CurveSegment, activeConflicts: Set<string> | null) {
  const minor = seg.severity === "low";
  if (!activeConflicts) return { opacity: minor ? 0.34 : 0.48, width: minor ? 1.2 : 1.35 };
  const hit = activeConflicts.has(seg.conflictId);
  return { opacity: hit ? 0.95 : 0.14, width: hit ? 2 : minor ? 1.2 : 1.35 };
}

function CurvePath({
  seg,
  activeConflictIds,
}: {
  seg: CurveSegment;
  activeConflictIds: Set<string> | null;
}) {
  const { opacity, width } = curveVisual(seg, activeConflictIds);
  return (
    <path
      d={seg.d}
      fill="none"
      stroke={SEVERITY_STROKE[seg.severity]}
      strokeWidth={width}
      strokeDasharray={seg.severity === "low" ? "4 3" : undefined}
      strokeLinecap="round"
      opacity={opacity}
      className="transition-[opacity,stroke-width] duration-(--ui-duration-normal)"
    />
  );
}

function OverlapCurves({
  stageEl,
  model,
  narrow,
  activeConflictIds,
}: {
  stageEl: HTMLDivElement | null;
  model: OverlapModel;
  narrow: boolean;
  activeConflictIds: Set<string> | null;
}) {
  const [geom, setGeom] = useState<CurveGeom>({ width: 0, height: 0, segments: [] });

  useLayoutEffect(() => {
    if (!stageEl) return;
    const update = () => setGeom(measureCurves(stageEl, model, narrow));
    update();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(update);
    ro.observe(stageEl);
    return () => ro.disconnect();
  }, [stageEl, model, narrow]);

  if (geom.width <= 0 || geom.segments.length === 0) return null;
  return (
    <svg
      width={geom.width}
      height={geom.height}
      viewBox={`0 0 ${geom.width} ${geom.height}`}
      className="pointer-events-none absolute inset-0 z-0 overflow-visible"
      aria-hidden="true"
      focusable="false"
    >
      {geom.segments.map((seg) => (
        <CurvePath key={seg.key} seg={seg} activeConflictIds={activeConflictIds} />
      ))}
    </svg>
  );
}
interface OverlapAnchor {
  x: number;
  y: number;
  above: boolean;
}

function useDetailDismiss(
  panelRef: RefObject<HTMLDialogElement | null>,
  triggerRef: RefObject<HTMLElement | null>,
  onClose: () => void,
) {
  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      onClose();
      triggerRef.current?.focus();
    };
    const onDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target || panelRef.current?.contains(target)) return;
      if (triggerRef.current?.contains(target)) return;
      onClose();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [onClose, panelRef, triggerRef]);
}

function ConflictSideRow({
  agent,
  harnesses,
}: {
  agent: OverlapAgentNode;
  harnesses?: Readonly<Record<string, OverlapHarness>>;
}) {
  const logo = agent.harness ? harnesses?.[agent.harness]?.logo : undefined;
  return (
    <div className="flex min-w-0 items-center gap-2 text-xs">
      <OverlapPixelMark seed={agent.key} hue={agent.hue} />
      <span className="shrink-0 font-semibold text-foreground" dir="auto">
        {agent.firstName}
      </span>
      {logo ? (
        <span className="inline-flex size-3.5 shrink-0 items-center justify-center [&>svg]:size-3.5">
          {logo}
        </span>
      ) : null}
      <span className="truncate text-muted-foreground" dir="auto">
        {agent.agentName}
      </span>
    </div>
  );
}

function ConflictDetailBody({
  conflict,
  model,
  harnesses,
  labels,
  titleId,
}: {
  conflict: NormalizedConflict;
  model: OverlapModel;
  harnesses?: Readonly<Record<string, OverlapHarness>>;
  labels: AgentOverlapMapLabels;
  titleId: string;
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <span
          className={cn(
            "inline-flex h-6 max-w-[160px] items-center rounded-md px-2 text-[11px] font-medium",
            SEVERITY_BADGE[conflict.severity],
          )}
        >
          <span className="truncate">{conflict.label}</span>
        </span>
        <span className="shrink-0 text-[11px] text-muted-foreground">
          {severityLabel(conflict.severity, labels)}
        </span>
      </div>
      <p id={titleId} className="m-0 text-[13px] leading-relaxed font-medium text-foreground">
        {conflict.title}
      </p>
      <div className="flex flex-col gap-1.5 border-t border-border/65 pt-2.5">
        {conflict.agentKeys.map((key) => {
          const agent = model.agents.get(key);
          return agent ? <ConflictSideRow key={key} agent={agent} harnesses={harnesses} /> : null;
        })}
      </div>
    </div>
  );
}

function AgentHeader({
  agent,
  harnesses,
  titleId,
}: {
  agent: OverlapAgentNode;
  harnesses?: Readonly<Record<string, OverlapHarness>>;
  titleId: string;
}) {
  const logo = agent.harness ? harnesses?.[agent.harness]?.logo : undefined;
  return (
    <div className="flex items-start gap-2.5">
      <span className="mt-0.5">
        <OverlapPixelMark seed={agent.key} hue={agent.hue} />
      </span>
      <div className="min-w-0 flex-1">
        <h3 id={titleId} className="m-0 truncate text-sm font-semibold text-foreground" dir="auto">
          {agent.person.name}
        </h3>
        <div className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
          {logo ? (
            <span className="inline-flex size-3.5 shrink-0 items-center justify-center [&>svg]:size-3.5">
              {logo}
            </span>
          ) : null}
          <span className="truncate" dir="auto">
            {agent.agentName}
          </span>
        </div>
      </div>
    </div>
  );
}

function AgentDetailBody({
  agent,
  model,
  harnesses,
  titleId,
}: {
  agent: OverlapAgentNode;
  model: OverlapModel;
  harnesses?: Readonly<Record<string, OverlapHarness>>;
  titleId: string;
}) {
  const list = model.conflicts.filter((c) => agent.conflictIds.includes(c.id));
  return (
    <div className="flex flex-col gap-2.5">
      <AgentHeader agent={agent} harnesses={harnesses} titleId={titleId} />
      {agent.person.note ? (
        <p className="m-0 text-xs leading-relaxed text-muted-foreground">{agent.person.note}</p>
      ) : null}
      <div className="flex flex-col gap-2 border-t border-border/65 pt-2.5">
        {list.map((c) => (
          <div key={c.id} className="grid grid-cols-[auto_1fr] items-start gap-2">
            <span
              className={cn(
                "inline-flex h-5 max-w-[96px] items-center rounded-md px-1.5 text-[11px] font-medium",
                SEVERITY_BADGE[c.severity],
              )}
            >
              <span className="truncate">{c.label}</span>
            </span>
            <span className="line-clamp-2 text-xs leading-snug text-foreground">{c.title}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

interface DetailProps {
  conflict: NormalizedConflict | null;
  agent: OverlapAgentNode | null;
  model: OverlapModel;
  harnesses?: Readonly<Record<string, OverlapHarness>>;
  labels: AgentOverlapMapLabels;
  anchor: OverlapAnchor;
  triggerRef: RefObject<HTMLElement | null>;
  onClose: () => void;
}

function OverlapDetail({
  conflict,
  agent,
  model,
  harnesses,
  labels,
  anchor,
  triggerRef,
  onClose,
}: DetailProps) {
  const panelRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useDetailDismiss(panelRef, triggerRef, onClose);
  if (!conflict && !agent) return null;

  return (
    <dialog
      ref={panelRef}
      open
      data-slot="agent-overlap-map-detail"
      aria-labelledby={titleId}
      style={{
        left: anchor.x,
        top: anchor.y,
        transform: anchor.above ? "translateY(-100%)" : undefined,
      }}
      className={overlapStyles.dialog}
    >
      {conflict ? (
        <ConflictDetailBody
          conflict={conflict}
          model={model}
          harnesses={harnesses}
          labels={labels}
          titleId={titleId}
        />
      ) : agent ? (
        <AgentDetailBody agent={agent} model={model} harnesses={harnesses} titleId={titleId} />
      ) : null}
    </dialog>
  );
}
interface OverlapAgentNode {
  key: string;
  person: OverlapPerson;
  firstName: string;
  agentName: string;
  harness?: string;
  conflictIds: string[];
  hue: number;
}

interface NormalizedConflict {
  id: string;
  label: string;
  title: string;
  severity: OverlapSeverity;
  agentKeys: string[];
}

interface OverlapModel {
  agents: Map<string, OverlapAgentNode>;
  left: OverlapAgentNode[];
  right: OverlapAgentNode[];
  allAgents: OverlapAgentNode[];
  conflicts: NormalizedConflict[];
  inSync: OverlapPerson[];
}

const AGENT_HUES = [278, 224, 342, 260, 162, 54, 206, 194, 238, 320];
const SEVERITY_RANK: Record<OverlapSeverity, number> = { high: 0, medium: 1, low: 2 };

const numberFormat = new Intl.NumberFormat();

export const DEFAULT_AGENT_OVERLAP_MAP_LABELS: AgentOverlapMapLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultTitle: "智能体冲突图谱",
  severityHigh: "需决策",
  severityMedium: "需关注",
  severityLow: "轻微",
  noConflicts: "当前无重叠冲突 — 所有智能体均保持同步",
  inSyncSummary: (names) => `${names} 已同步`,
  agentConflictsSr: (personName, count) => `（${personName}，${count} 项冲突）`,
  conflictSr: (severity, title) => `（${severity}：${title}）`,
};

function severityLabel(
  severity: OverlapSeverity,
  labels: AgentOverlapMapLabels = DEFAULT_AGENT_OVERLAP_MAP_LABELS,
): string {
  return {
    high: labels.severityHigh,
    medium: labels.severityMedium,
    low: labels.severityLow,
  }[severity];
}

function formatOverlapCount(value: number, formatValue?: (value: number) => string): string {
  return formatValue ? formatValue(value) : numberFormat.format(value);
}

function sortedBy<T>(items: readonly T[], compare: (a: T, b: T) => number): T[] {
  const out = [...items];
  for (let i = 1; i < out.length; i += 1) {
    const cur = out[i]!;
    let j = i - 1;
    while (j >= 0 && compare(out[j]!, cur) > 0) {
      out[j + 1] = out[j]!;
      j -= 1;
    }
    out[j + 1] = cur;
  }
  return out;
}

function extractFirstName(name: string): string {
  const parts = name.trim().split(/\s+/);
  for (const part of parts) {
    if (/\p{L}/u.test(part)) return part;
  }
  return parts[0] ?? name;
}

function agentNodeKey(personId: string, agentName: string): string {
  return `${personId}::${agentName}`;
}

function normalizeSides(
  sides: readonly OverlapSide[],
  peopleMap: Map<string, OverlapPerson>,
  agents: Map<string, OverlapAgentNode>,
  conflictId: string,
): string[] {
  const keys: string[] = [];
  const seen = new Set<string>();
  for (const side of sides) {
    const person = peopleMap.get(side.personId);
    if (!person) continue;
    const key = agentNodeKey(side.personId, side.agentName);
    if (seen.has(key)) continue;
    seen.add(key);
    keys.push(key);
    const existing = agents.get(key);
    if (existing) {
      existing.conflictIds.push(conflictId);
      if (!existing.harness && side.harness) existing.harness = side.harness;
    } else {
      agents.set(key, {
        key,
        person,
        firstName: extractFirstName(person.name),
        agentName: side.agentName,
        harness: side.harness,
        conflictIds: [conflictId],
        hue: AGENT_HUES[agents.size % AGENT_HUES.length]!,
      });
    }
  }
  return keys;
}

function linkPeers(peers: Map<string, Set<string>>, keys: readonly string[]) {
  for (const a of keys) {
    const bucket = peers.get(a) ?? new Set<string>();
    peers.set(a, bucket);
    for (const b of keys) {
      if (a !== b) bucket.add(b);
    }
  }
}

function buildPeerMap(conflicts: readonly NormalizedConflict[]): Map<string, Set<string>> {
  const peers = new Map<string, Set<string>>();
  for (const c of conflicts) {
    linkPeers(peers, c.agentKeys);
  }
  return peers;
}

function sideBalance(peers: Set<string> | undefined, sideOf: Map<string, "L" | "R">): number {
  let balance = 0;
  if (!peers) return balance;
  for (const p of peers) {
    const s = sideOf.get(p);
    if (s === "L") balance += 1;
    if (s === "R") balance -= 1;
  }
  return balance;
}

function partitionAgents(
  nodes: readonly OverlapAgentNode[],
  conflicts: readonly NormalizedConflict[],
): { left: OverlapAgentNode[]; right: OverlapAgentNode[] } {
  const left: OverlapAgentNode[] = [];
  const right: OverlapAgentNode[] = [];
  const sideOf = new Map<string, "L" | "R">();
  const targetLeft = Math.ceil(nodes.length / 2);
  const targetRight = nodes.length - targetLeft;
  const peers = buildPeerMap(conflicts);
  const ranked = sortedBy(nodes, (a, b) => b.conflictIds.length - a.conflictIds.length);
  for (const node of ranked) {
    const balance = sideBalance(peers.get(node.key), sideOf);
    const putLeft = left.length < targetLeft && (right.length >= targetRight || balance <= 0);
    if (putLeft) {
      left.push(node);
      sideOf.set(node.key, "L");
    } else {
      right.push(node);
      sideOf.set(node.key, "R");
    }
  }
  return { left, right };
}

function averagePos(ids: readonly string[], pos: Map<string, number>, fallback: number): number {
  let sum = 0;
  let count = 0;
  for (const id of ids) {
    const p = pos.get(id);
    if (p !== undefined) {
      sum += p;
      count += 1;
    }
  }
  return count > 0 ? sum / count : fallback;
}

function orderColumns(
  left: readonly OverlapAgentNode[],
  right: readonly OverlapAgentNode[],
  conflicts: readonly NormalizedConflict[],
): { left: OverlapAgentNode[]; right: OverlapAgentNode[]; conflicts: NormalizedConflict[] } {
  let curLeft = [...left];
  let curRight = [...right];
  let curConflicts = sortedBy(
    conflicts,
    (a, b) => SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity],
  );
  for (let pass = 0; pass < 2; pass += 1) {
    const cPos = new Map(
      curConflicts.map((c, i) => [c.id, i / Math.max(1, curConflicts.length - 1)]),
    );
    curLeft = sortedBy(
      curLeft,
      (a, b) => averagePos(a.conflictIds, cPos, 0.5) - averagePos(b.conflictIds, cPos, 0.5),
    );
    curRight = sortedBy(
      curRight,
      (a, b) => averagePos(a.conflictIds, cPos, 0.5) - averagePos(b.conflictIds, cPos, 0.5),
    );
    const aPos = new Map<string, number>();
    curLeft.forEach((a, i) => aPos.set(a.key, i / Math.max(1, curLeft.length - 1)));
    curRight.forEach((a, i) => aPos.set(a.key, i / Math.max(1, curRight.length - 1)));
    curConflicts = sortedBy(curConflicts, (a, b) => {
      const diff = averagePos(a.agentKeys, aPos, 0.5) - averagePos(b.agentKeys, aPos, 0.5);
      return Math.abs(diff) > 0.08 ? diff : SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity];
    });
  }
  return { left: curLeft, right: curRight, conflicts: curConflicts };
}

function buildOverlapModel(
  people: readonly OverlapPerson[],
  rawConflicts: readonly OverlapConflict[],
): OverlapModel {
  const peopleMap = new Map<string, OverlapPerson>();
  for (const p of people) {
    if (!peopleMap.has(p.id)) peopleMap.set(p.id, p);
  }
  const agents = new Map<string, OverlapAgentNode>();
  const validConflicts: NormalizedConflict[] = [];
  const seenConflict = new Set<string>();
  for (const c of rawConflicts) {
    if (seenConflict.has(c.id)) continue;
    const agentKeys = normalizeSides(c.sides, peopleMap, agents, c.id);
    if (agentKeys.length === 0) continue;
    seenConflict.add(c.id);
    validConflicts.push({
      id: c.id,
      label: c.label,
      title: c.title,
      severity: c.severity,
      agentKeys,
    });
  }
  const activePeople = new Set<string>();
  for (const node of agents.values()) activePeople.add(node.person.id);
  const inSync = [...peopleMap.values()].filter((p) => !activePeople.has(p.id));
  const split = partitionAgents([...agents.values()], validConflicts);
  const ordered = orderColumns(split.left, split.right, validConflicts);
  return {
    agents,
    left: ordered.left,
    right: ordered.right,
    allAgents: [...ordered.left, ...ordered.right],
    conflicts: ordered.conflicts,
    inSync,
  };
}
function OverlapHeader({
  titleId,
  title,
  count,
  showMeta,
  labels,
  formatValue,
}: {
  titleId: string;
  title: ReactNode;
  count: number;
  showMeta: boolean;
  labels: AgentOverlapMapLabels;
  formatValue?: (value: number) => string;
}) {
  return (
    <header data-slot="agent-overlap-map-header" className={overlapStyles.header}>
      <div className="flex items-center gap-2">
        <h2 id={titleId} className="m-0 text-sm font-semibold text-foreground">
          {title}
        </h2>
        {showMeta && count > 0 ? (
          <span className={overlapStyles.count}>{formatOverlapCount(count, formatValue)}</span>
        ) : null}
      </div>
      {showMeta && count > 0 ? (
        <div className={overlapStyles.legend} aria-hidden="true">
          {(["high", "medium", "low"] as const).map((sev) => (
            <span key={sev} className="inline-flex items-center gap-1.5">
              <span className={cn("size-1.5 rounded-full", SEVERITY_DOT[sev])} />
              <span>{severityLabel(sev, labels)}</span>
            </span>
          ))}
        </div>
      ) : null}
    </header>
  );
}

interface AgentChipProps {
  agent: OverlapAgentNode;
  harnesses?: Readonly<Record<string, OverlapHarness>>;
  narrow: boolean;
  selected: boolean;
  dimmed: boolean;
  labels: AgentOverlapMapLabels;
  onClick: (el: HTMLButtonElement) => void;
  onHover: (key: string | null) => void;
}

function AgentChip(p: AgentChipProps) {
  const { agent, harnesses, narrow, selected, dimmed, labels, onClick, onHover } = p;
  const logo = agent.harness ? harnesses?.[agent.harness]?.logo : undefined;
  return (
    <button
      type="button"
      data-slot="agent-overlap-map-agent"
      data-overlap-agent={agent.key}
      aria-expanded={selected}
      onClick={(e) => onClick(e.currentTarget)}
      onMouseEnter={() => onHover(agent.key)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(agent.key)}
      onBlur={() => onHover(null)}
      className={cn(
        overlapStyles.chip,
        selected && overlapStyles.chipActive,
        dimmed && "opacity-30",
      )}
    >
      <OverlapPixelMark seed={agent.key} hue={agent.hue} />
      <span className="shrink-0 text-[13px] font-semibold text-foreground" dir="auto">
        {agent.firstName}
      </span>
      {logo ? (
        <span
          className={cn(
            "inline-flex size-3.5 shrink-0 items-center justify-center [&>svg]:size-3.5",
            narrow && "ml-auto",
          )}
        >
          {logo}
        </span>
      ) : null}
      {!narrow ? (
        <span className="truncate text-xs text-muted-foreground" dir="auto">
          {agent.agentName}
        </span>
      ) : null}
      <span className="sr-only">
        {narrow ? ` ${agent.agentName}` : ""}
        {labels.agentConflictsSr(agent.person.name, agent.conflictIds.length)}
      </span>
    </button>
  );
}

function ConflictBadge({
  conflict,
  selected,
  highlighted,
  dimmed,
  labels,
  onClick,
  onHighlight,
}: {
  conflict: NormalizedConflict;
  selected: boolean;
  highlighted: boolean;
  dimmed: boolean;
  labels: AgentOverlapMapLabels;
  onClick: (el: HTMLButtonElement) => void;
  onHighlight: (id: string | null) => void;
}) {
  return (
    <button
      type="button"
      data-slot="agent-overlap-map-conflict"
      data-overlap-conflict={conflict.id}
      aria-expanded={selected}
      onClick={(e) => onClick(e.currentTarget)}
      onMouseEnter={() => onHighlight(conflict.id)}
      onMouseLeave={() => onHighlight(null)}
      onFocus={() => onHighlight(conflict.id)}
      onBlur={() => onHighlight(null)}
      className={cn(
        overlapStyles.badge,
        SEVERITY_BADGE[conflict.severity],
        (selected || highlighted) && SEVERITY_BADGE_ACTIVE[conflict.severity],
        dimmed && "opacity-30",
      )}
    >
      <span className="truncate">{conflict.label}</span>
      <span className="sr-only">
        {labels.conflictSr(severityLabel(conflict.severity, labels), conflict.title)}
      </span>
    </button>
  );
}

function OverlapFooter({ model, labels }: { model: OverlapModel; labels: AgentOverlapMapLabels }) {
  if (model.inSync.length === 0) return null;
  const names = model.inSync.map((p) => extractFirstName(p.name)).join("、");
  return (
    <footer data-slot="agent-overlap-map-footer" className={overlapStyles.footer}>
      <OverlapPixelMark seed={model.inSync[0]!.id} muted />
      <span dir="auto">{labels.inSyncSummary(names)}</span>
    </footer>
  );
}
function useNarrowContainer(ref: RefObject<HTMLElement | null>): boolean {
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const sync = () => setNarrow(el.clientWidth > 0 && el.clientWidth < 560);
    sync();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return narrow;
}

function measureAnchor(root: HTMLElement | null, button: HTMLElement): OverlapAnchor {
  if (!root) return { x: 8, y: 48, above: false };
  const rb = root.getBoundingClientRect();
  const bb = button.getBoundingClientRect();
  const cardWidth = Math.min(284, Math.max(200, rb.width - 16));
  const rawX = bb.left - rb.left + bb.width / 2 - cardWidth / 2;
  const x = Math.max(8, Math.min(rb.width - cardWidth - 8, rawX));
  const above = rb.bottom - bb.bottom < 185 && bb.top - rb.top > 185;
  return { x, y: above ? bb.top - rb.top - 8 : bb.bottom - rb.top + 8, above };
}

function collectAgentFocus(model: OverlapModel, agent: OverlapAgentNode) {
  const activeConflicts = new Set(agent.conflictIds);
  const activeAgents = new Set<string>([agent.key]);
  for (const c of model.conflicts) {
    if (!activeConflicts.has(c.id)) continue;
    for (const k of c.agentKeys) activeAgents.add(k);
  }
  return { activeConflicts, activeAgents };
}

function computeFocus(
  model: OverlapModel,
  conflictId: string | null,
  agentKey: string | null,
): { activeConflicts: Set<string> | null; activeAgents: Set<string> | null } {
  if (conflictId) {
    const c = model.conflicts.find((item) => item.id === conflictId);
    if (c) return { activeConflicts: new Set([c.id]), activeAgents: new Set(c.agentKeys) };
  }
  if (agentKey) {
    const a = model.agents.get(agentKey);
    if (a) return collectAgentFocus(model, a);
  }
  return { activeConflicts: null, activeAgents: null };
}

function resolveAgentKey(
  controlledPerson: string | null | undefined,
  innerAgent: string | null,
  model: OverlapModel,
): string | null {
  if (controlledPerson === undefined) return innerAgent;
  if (controlledPerson === null) return null;
  if (innerAgent && model.agents.get(innerAgent)?.person.id === controlledPerson) return innerAgent;
  return model.allAgents.find((a) => a.person.id === controlledPerson)?.key ?? null;
}

function initialAgentKey(defaultPersonId: string | null | undefined, model: OverlapModel) {
  if (!defaultPersonId) return null;
  return model.allAgents.find((a) => a.person.id === defaultPersonId)?.key ?? null;
}

function useOverlapSelection(props: AgentOverlapMapBaseProps, model: OverlapModel) {
  const [innerConflict, setInnerConflict] = useState<string | null>(
    props.defaultSelectedConflictId ?? null,
  );
  const [innerAgent, setInnerAgent] = useState<string | null>(() =>
    initialAgentKey(props.defaultSelectedPersonId, model),
  );
  const [innerHover, setInnerHover] = useState<string | null>(
    props.defaultHighlightedConflictId ?? null,
  );
  const selectedConflictId =
    props.selectedConflictId !== undefined ? props.selectedConflictId : innerConflict;
  const selectedAgentKey = useMemo(
    () => resolveAgentKey(props.selectedPersonId, innerAgent, model),
    [props.selectedPersonId, innerAgent, model],
  );
  const highlightedConflictId =
    props.highlightedConflictId !== undefined ? props.highlightedConflictId : innerHover;
  return {
    selectedConflictId,
    selectedAgentKey,
    highlightedConflictId,
    setInnerConflict,
    setInnerAgent,
    setInnerHover,
  };
}

function useOverlapActions(
  props: AgentOverlapMapBaseProps,
  sel: ReturnType<typeof useOverlapSelection>,
  openTrigger: (el: HTMLButtonElement, root: HTMLElement | null) => void,
) {
  const setHighlight = (id: string | null) => {
    if (props.highlightedConflictId === undefined) sel.setInnerHover(id);
    props.onHighlightConflict?.(id);
  };
  const closeAll = () => {
    if (sel.selectedConflictId !== null) {
      if (props.selectedConflictId === undefined) sel.setInnerConflict(null);
      props.onSelectConflict?.(null);
    }
    if (sel.selectedAgentKey !== null) {
      if (props.selectedPersonId === undefined) sel.setInnerAgent(null);
      props.onSelectPerson?.(null);
    }
  };
  const toggleConflict = (id: string, el: HTMLButtonElement, root: HTMLElement | null) => {
    const next = sel.selectedConflictId === id ? null : id;
    if (props.selectedConflictId === undefined) sel.setInnerConflict(next);
    if (props.selectedPersonId === undefined) sel.setInnerAgent(null);
    if (sel.selectedAgentKey !== null) props.onSelectPerson?.(null);
    props.onSelectConflict?.(next);
    openTrigger(el, root);
  };
  const toggleAgent = (
    agent: OverlapAgentNode,
    el: HTMLButtonElement,
    root: HTMLElement | null,
  ) => {
    const next = sel.selectedAgentKey === agent.key ? null : agent.key;
    sel.setInnerAgent(next);
    if (props.selectedConflictId === undefined) sel.setInnerConflict(null);
    if (sel.selectedConflictId !== null) props.onSelectConflict?.(null);
    props.onSelectPerson?.(next ? agent.person.id : null);
    openTrigger(el, root);
  };
  return { setHighlight, closeAll, toggleConflict, toggleAgent };
}

function useOverlapState(props: AgentOverlapMapBaseProps, model: OverlapModel, narrow: boolean) {
  const sel = useOverlapSelection(props, model);
  const [hoverAgent, setHoverAgent] = useState<string | null>(null);
  const [anchor, setAnchor] = useState<OverlapAnchor & { narrow: boolean }>({
    x: 8,
    y: 56,
    above: false,
    narrow,
  });
  const triggerRef = useRef<HTMLElement | null>(null);
  const openTrigger = (el: HTMLButtonElement, root: HTMLElement | null) => {
    triggerRef.current = el;
    setAnchor({ ...measureAnchor(root, el), narrow });
  };
  const actions = useOverlapActions(props, sel, openTrigger);
  return {
    selectedConflictId: anchor.narrow === narrow ? sel.selectedConflictId : null,
    selectedAgentKey: anchor.narrow === narrow ? sel.selectedAgentKey : null,
    highlightedConflictId: sel.highlightedConflictId,
    hoverAgent,
    setHoverAgent,
    anchor,
    triggerRef,
    ...actions,
  };
}
const EMPTY_PEOPLE: readonly OverlapPerson[] = [];
const EMPTY_CONFLICTS: readonly OverlapConflict[] = [];

function nativeSectionProps<TSource>(props: AgentOverlapMapProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    selectedConflictId: _sc,
    defaultSelectedConflictId: _dsc,
    selectedPersonId: _sp,
    defaultSelectedPersonId: _dsp,
    highlightedConflictId: _hc,
    defaultHighlightedConflictId: _dhc,
    onSelectConflict: _osc,
    onSelectPerson: _osp,
    onHighlightConflict: _ohc,
    height: _height,
    title: _title,
    formatValue: _fv,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

interface BoardProps {
  model: OverlapModel;
  harnesses?: Readonly<Record<string, OverlapHarness>>;
  narrow: boolean;
  height?: number;
  labels: AgentOverlapMapLabels;
  state: ReturnType<typeof useOverlapState>;
  rootRef: RefObject<HTMLElement | null>;
}

function AgentColumn({
  list,
  narrow,
  activeAgents,
  board,
}: {
  list: readonly OverlapAgentNode[];
  narrow: boolean;
  activeAgents: Set<string> | null;
  board: BoardProps;
}) {
  return (
    <div className="flex min-w-0 flex-col justify-center gap-2.5">
      {list.map((agent) => (
        <AgentChip
          key={agent.key}
          agent={agent}
          harnesses={board.harnesses}
          narrow={narrow}
          selected={board.state.selectedAgentKey === agent.key}
          dimmed={activeAgents !== null && !activeAgents.has(agent.key)}
          labels={board.labels}
          onClick={(el) => board.state.toggleAgent(agent, el, board.rootRef.current)}
          onHover={board.state.setHoverAgent}
        />
      ))}
    </div>
  );
}

function ConflictColumn({
  activeConflicts,
  board,
}: {
  activeConflicts: Set<string> | null;
  board: BoardProps;
}) {
  const { model, narrow, state, rootRef, labels } = board;
  return (
    <div
      className={cn("flex flex-col justify-center gap-2.5", narrow ? "items-end" : "items-center")}
    >
      {model.conflicts.map((conflict) => (
        <ConflictBadge
          key={conflict.id}
          conflict={conflict}
          selected={state.selectedConflictId === conflict.id}
          highlighted={state.highlightedConflictId === conflict.id}
          dimmed={activeConflicts !== null && !activeConflicts.has(conflict.id)}
          labels={labels}
          onClick={(el) => state.toggleConflict(conflict.id, el, rootRef.current)}
          onHighlight={state.setHighlight}
        />
      ))}
    </div>
  );
}

function OverlapBoard(board: BoardProps) {
  const { model, narrow, height, state } = board;
  const [stageEl, setStageEl] = useState<HTMLDivElement | null>(null);
  const focusConflict = state.selectedConflictId ?? state.highlightedConflictId;
  const focusAgent = focusConflict ? null : (state.selectedAgentKey ?? state.hoverAgent);
  const { activeConflicts, activeAgents } = computeFocus(model, focusConflict, focusAgent);
  return (
    <div
      ref={setStageEl}
      data-slot="agent-overlap-map-board"
      style={height ? { minHeight: height } : undefined}
      className={cn(
        "relative grid items-center py-2",
        narrow
          ? "grid-cols-[minmax(0,1fr)_auto] gap-x-8"
          : "grid-cols-[minmax(0,180px)_1fr_minmax(0,180px)] gap-x-6",
      )}
    >
      <OverlapCurves
        stageEl={stageEl}
        model={model}
        narrow={narrow}
        activeConflictIds={activeConflicts}
      />
      <AgentColumn
        list={narrow ? model.allAgents : model.left}
        narrow={narrow}
        activeAgents={activeAgents}
        board={board}
      />
      <ConflictColumn activeConflicts={activeConflicts} board={board} />
      {!narrow ? (
        <AgentColumn list={model.right} narrow={false} activeAgents={activeAgents} board={board} />
      ) : null}
    </div>
  );
}

interface OverlapBodyProps {
  model: OverlapModel;
  harnesses?: Readonly<Record<string, OverlapHarness>>;
  baseProps: AgentOverlapMapBaseProps;
  labels: AgentOverlapMapLabels;
  rootRef: RefObject<HTMLElement | null>;
}

function OverlapBody({ model, harnesses, baseProps, labels, rootRef }: OverlapBodyProps) {
  const narrow = useNarrowContainer(rootRef);
  const state = useOverlapState(baseProps, model, narrow);
  const openConflict = model.conflicts.find((c) => c.id === state.selectedConflictId) ?? null;
  const openAgent = state.selectedAgentKey
    ? (model.agents.get(state.selectedAgentKey) ?? null)
    : null;

  if (model.conflicts.length === 0) {
    return (
      <div className="flex items-center gap-2 py-8 text-xs text-muted-foreground">
        <OverlapPixelMark seed="sync" muted />
        <span>{labels.noConflicts}</span>
      </div>
    );
  }
  const board: BoardProps = {
    model,
    harnesses,
    narrow,
    height: baseProps.height,
    labels,
    state,
    rootRef,
  };
  return (
    <>
      <OverlapBoard {...board} />
      <OverlapFooter model={model} labels={labels} />
      <OverlapDetail
        conflict={openConflict}
        agent={openAgent}
        model={model}
        harnesses={harnesses}
        labels={labels}
        anchor={state.anchor}
        triggerRef={state.triggerRef}
        onClose={state.closeAll}
      />
    </>
  );
}

function OverlapDataRegion({
  status,
  data,
  model,
  props,
  labels,
  rootRef,
}: {
  status: ReturnType<typeof resolveDataStatus>;
  data: AgentOverlapMapData | undefined;
  model: OverlapModel;
  props: AgentOverlapMapBaseProps;
  labels: AgentOverlapMapLabels;
  rootRef: RefObject<HTMLElement | null>;
}) {
  return (
    <DataState
      status={status}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={labels}
      skeletonRows={4}
    >
      {data ? (
        <OverlapBody
          model={model}
          harnesses={data.harnesses}
          baseProps={props}
          labels={labels}
          rootRef={rootRef}
        />
      ) : null}
    </DataState>
  );
}

export function AgentOverlapMap<TSource = AgentOverlapMapData>(
  props: AgentOverlapMapProps<TSource>,
) {
  const data = useAdaptedData(props);
  const isEmpty = !data || (data.people.length === 0 && data.conflicts.length === 0);
  const status = resolveDataStatus(props.status, isEmpty);
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_OVERLAP_MAP_LABELS, ...props.labels }),
    [props.labels],
  );
  const people = data?.people ?? EMPTY_PEOPLE;
  const conflicts = data?.conflicts ?? EMPTY_CONFLICTS;
  const model = useMemo(() => buildOverlapModel(people, conflicts), [people, conflicts]);
  const rootRef = useRef<HTMLElement>(null);
  const titleId = useId();

  return (
    <article
      ref={rootRef}
      data-slot="agent-overlap-map"
      data-status={status}
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      className={cn(overlapStyles.shell, props.className)}
      {...nativeSectionProps(props)}
    >
      <OverlapHeader
        titleId={titleId}
        title={props.title ?? labels.defaultTitle}
        count={model.conflicts.length}
        showMeta={status === "success"}
        labels={labels}
        formatValue={props.formatValue}
      />
      <OverlapDataRegion
        status={status}
        data={data}
        model={model}
        props={props}
        labels={labels}
        rootRef={rootRef}
      />
    </article>
  );
}
