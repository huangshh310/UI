// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

const OWNED_KEYS = new Set(
  "data,adapter,status,error,onRetry,loadingState,emptyState,errorState,surface,title,subtitle,agent,sources,models,previousHitRate,ranges,range,defaultRange,onRangeChange,selectedSource,defaultSelectedSource,onSelectedSourceChange,label,labels,className".split(
    ",",
  ),
);

export function pickCacheSectionAttrs(
  props: CacheFlowProps<unknown>,
): Omit<ComponentProps<"section">, "title"> {
  const attrs: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(props)) {
    if (!OWNED_KEYS.has(key)) attrs[key] = val;
  }
  return attrs as Omit<ComponentProps<"section">, "title">;
}

export const CACHE_FLOW_WIDTH = 740;
export const CACHE_FLOW_HEIGHT = 240;
export const CACHE_FLOW_COL_X = [112, 284, 456, 628] as const;

export const fmtRate = (v: number): string => (v >= 10 ? Math.round(v).toString() : v.toFixed(1));
export const fmtPct = (v: number): string => v.toFixed(1);

export const cubicAt = (a: number, b: number, c: number, d: number, t: number): number => {
  const u = 1 - t;
  return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
};

export function readCssRgb(css: CSSStyleDeclaration, name: string, fallback: string): string {
  const s = css.getPropertyValue(name).trim();
  const h = s.startsWith("#")
    ? s.length === 4
      ? `${s[1]}${s[1]}${s[2]}${s[2]}${s[3]}${s[3]}`
      : s.slice(1)
    : "";
  if (h.length === 6) {
    const n = Number.parseInt(h, 16);
    return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
  }
  const m = s.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/);
  return m ? `${m[1]}, ${m[2]}, ${m[3]}` : fallback;
}

export function sortDescBy<T>(items: readonly T[], by: (x: T) => number): T[] {
  const out: T[] = [];
  for (const item of items) {
    const idx = out.findIndex((cur) => by(item) > by(cur));
    out.splice(idx < 0 ? out.length : idx, 0, item);
  }
  return out;
}

export const clamp01 = (v: number): number =>
  Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0;
const clamp0 = (v: number): number => (Number.isFinite(v) ? Math.max(0, v) : 0);

export function normalizeSources(raw: readonly CacheSource[], others: (n: number) => string) {
  const clean = raw.map((s) => ({ ...s, rate: clamp0(s.rate), hitRate: clamp01(s.hitRate) }));
  if (clean.length <= 6) return clean;
  const sorted = sortDescBy(clean, (s) => s.rate);
  const rest = sorted.slice(5);
  const rate = rest.reduce((acc, s) => acc + s.rate, 0);
  const hit = rest.reduce((acc, s) => acc + s.rate * s.hitRate, 0);
  const hitRate = rate > 0 ? hit / rate : 0;
  return [
    ...sorted.slice(0, 5),
    { id: "__others_sources__", name: others(rest.length), rate, hitRate },
  ];
}

export function normalizeModels(raw: readonly CacheModel[], others: (n: number) => string) {
  const clean = raw.map((m) => ({ ...m, share: clamp0(m.share), errorRate: clamp01(m.errorRate) }));
  let merged = clean;
  if (clean.length > 4) {
    const sorted = sortDescBy(clean, (m) => m.share);
    const rest = sorted.slice(3);
    const share = rest.reduce((acc, m) => acc + m.share, 0);
    const err = rest.reduce((acc, m) => acc + m.share * m.errorRate, 0);
    const errorRate = share > 0 ? err / share : 0;
    merged = [
      ...sorted.slice(0, 3),
      { id: "__others_models__", name: others(rest.length), share, errorRate },
    ];
  }
  const sum = merged.reduce((acc, m) => acc + m.share, 0);
  return merged.map((m) => ({ ...m, share: sum > 0 ? m.share / sum : 1 / merged.length }));
}

export const DEFAULT_CACHE_FLOW_LABELS: CacheFlowLabels = {
  loading: "正在加载缓存流向数据",
  empty: "暂无缓存流向数据",
  error: "缓存流向数据加载失败",
  retry: "重试",
  regionLabel: "语义缓存流向分析",
  rangeGroupLabel: "时间窗口",
  sourceFilterLabel: "按请求来源筛选",
  hitRateLabel: "缓存命中率",
  cachedNode: "缓存命中",
  missNode: "未命中",
  answeredNode: "已响应",
  errorNode: "调用异常",
  othersName: (count) => `其余 ${count} 项`,
  requestsPerSec: "请求速率 /s",
  toModelPerSec: "进入模型 /s",
  errorPct: "调用异常 %",
  deltaUnit: "pts",
  periodCompare: (long) => `较上一${long}`,
  sourceAllHint: "点击来源可锁定并查看独立指标",
  sourceFocusHint: (name) => `当前锁定：${name}（再次点击取消）`,
  chartAriaLabel: "语义缓存四列请求流向图",
  ribbonHitSub: (pct) => `占该来源 ${pct}%`,
  ribbonMissSub: (pct) => `占该来源 ${pct}%`,
  ribbonCachedOutSub: (pct) => `占总流量 ${pct}%`,
  ribbonModelShareSub: (pct) => `占模型分流 ${pct}%`,
  ribbonAnsweredSub: (pct) => `模型成功率 ${pct}%`,
  ribbonErrorSub: (pct) => `模型异常率 ${pct}%`,
};

export const cacheFlowRootClass = (surface: CacheFlowSurface, className?: string): string =>
  cn(
    "@container/cfl relative box-border flex w-full max-w-[780px] min-w-0 flex-col bg-card p-4 text-[13px] leading-5 text-foreground antialiased @[560px]/cfl:p-5",
    surface === "classic"
      ? "rounded-[20px] border border-border shadow-xs"
      : "rounded-[14px] shadow-[0_0_0_0.5px_var(--ui-border),0_1px_1px_-1px_rgba(0,0,0,0.1),0_1px_2px_0_rgba(0,0,0,0.05)]",
    className,
  );

export const cacheFlowRangeGroupClass = (surface: CacheFlowSurface): string =>
  cn(
    "inline-flex shrink-0 items-center gap-0.5 p-0.5",
    surface === "classic"
      ? "rounded-lg border border-border bg-secondary/70"
      : "rounded-md bg-secondary shadow-[inset_0_0_0_0.5px_var(--ui-border)]",
  );

export const cacheFlowRangeTabClass = (surface: CacheFlowSurface, active: boolean): string =>
  cn(
    "inline-flex h-6 cursor-pointer items-center justify-center border-0 px-2 text-xs leading-none font-medium transition-colors duration-150",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    surface === "classic" ? "rounded-md" : "rounded-[4px]",
    active
      ? "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.06)]"
      : "bg-transparent text-muted-foreground hover:text-foreground",
  );

export const cacheFlowDeltaClass = (surface: CacheFlowSurface, positive: boolean): string => {
  if (surface === "classic") {
    return cn(
      "inline-flex items-center text-[13px] leading-5 font-semibold tabular-nums",
      positive ? "text-success" : "text-destructive",
    );
  }
  return cn(
    "inline-flex h-5 items-center rounded-[5px] px-1.5 text-xs leading-4 font-medium tabular-nums",
    positive ? "bg-success-soft text-success" : "bg-destructive-soft text-destructive",
  );
};

export const cacheFlowTagClass = (tone: "primary" | "error", dimmed: boolean): string =>
  cn(
    "cfl-tag inline-flex items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[11px] leading-4 font-medium whitespace-nowrap transition-opacity duration-200",
    tone === "error"
      ? "bg-destructive-soft text-destructive ring-1 ring-destructive/20"
      : "bg-card/95 text-foreground shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.05)]",
    dimmed && "opacity-40",
  );

export const cacheFlowChipClass = (active: boolean): string =>
  cn(
    "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border-0 px-2.5 text-xs leading-none font-medium transition-colors duration-150",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    active
      ? "bg-info-soft text-signal ring-1 ring-signal/25"
      : "bg-secondary text-muted-foreground hover:bg-accent hover:text-foreground",
  );

export const cacheFlowStatCardClass = (surface: CacheFlowSurface): string =>
  cn(
    "flex min-w-0 flex-col gap-1 bg-secondary/45 px-3.5 py-3",
    surface === "classic"
      ? "rounded-xl border border-border bg-card shadow-2xs"
      : "rounded-[10px] shadow-[inset_0_0_0_0.5px_var(--ui-border)]",
  );

export const cacheFlowTooltipClass =
  "pointer-events-none absolute z-20 flex min-w-[152px] flex-col gap-0.5 rounded-lg bg-popover px-2.5 py-2 text-xs leading-4 text-popover-foreground shadow-[0_0_0_0.5px_var(--ui-border-strong),0_6px_16px_rgba(0,0,0,0.12)]";
export type CacheFlowSurface = "clean" | "classic";

export interface CacheSource {
  id: string;
  name: string;
  logo?: ReactNode;
  rate: number;
  hitRate: number;
}

export interface CacheModel {
  id: string;
  name: string;
  logo?: ReactNode;
  share: number;
  errorRate: number;
}

export interface CacheRangeSnapshot {
  sources: readonly CacheSource[];
  models: readonly CacheModel[];
  previousHitRate?: number;
}

export interface CacheRange {
  id: string;
  label: string;
  long?: string;
  snapshot?: CacheRangeSnapshot;
}

export interface CacheFlowData {
  title?: string;
  subtitle?: string;
  agent?: string;
  sources?: readonly CacheSource[];
  models?: readonly CacheModel[];
  previousHitRate?: number;
  ranges?: readonly CacheRange[];
}

export interface CacheFlowLabels extends DataStateLabels {
  regionLabel: string;
  rangeGroupLabel: string;
  sourceFilterLabel: string;
  hitRateLabel: string;
  cachedNode: string;
  missNode: string;
  answeredNode: string;
  errorNode: string;
  othersName: (count: number) => string;
  requestsPerSec: string;
  toModelPerSec: string;
  errorPct: string;
  deltaUnit: string;
  periodCompare: (long: string) => string;
  sourceAllHint: string;
  sourceFocusHint: (name: string) => string;
  chartAriaLabel: string;
  ribbonHitSub: (pct: string) => string;
  ribbonMissSub: (pct: string) => string;
  ribbonCachedOutSub: (pct: string) => string;
  ribbonModelShareSub: (pct: string) => string;
  ribbonAnsweredSub: (pct: string) => string;
  ribbonErrorSub: (pct: string) => string;
}

export interface CacheFlowBaseProps
  extends Omit<ComponentProps<"section">, "title">, DataStatusProps {
  surface?: CacheFlowSurface;
  title?: ReactNode;
  subtitle?: ReactNode;
  agent?: string;
  sources?: readonly CacheSource[];
  models?: readonly CacheModel[];
  previousHitRate?: number;
  ranges?: readonly CacheRange[];
  range?: string;
  defaultRange?: string;
  onRangeChange?: (id: string) => void;
  selectedSource?: string | null;
  defaultSelectedSource?: string | null;
  onSelectedSourceChange?: (id: string | null) => void;
  label?: string;
  labels?: Partial<CacheFlowLabels>;
}

export type CacheFlowProps<TSource = CacheFlowData> = CacheFlowBaseProps &
  DataSourceProps<CacheFlowData, TSource>;

export interface CacheFlowStats {
  requestsPerSec: number;
  toModelPerSec: number;
  errorPct: number;
}

export interface CacheFlowNode {
  id: string;
  col: 0 | 1 | 2 | 3;
  label: string;
  x: number;
  y: number;
  height: number;
  value: number;
  sourceId?: string;
  tone: "primary" | "error";
  logo?: ReactNode;
  align: "left" | "top" | "right";
}

export interface CacheFlowRibbon {
  id: string;
  sourceId: string;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  cpx0: number;
  cpx1: number;
  width: number;
  rate: number;
  tone: "primary" | "error";
  path: string;
  tooltip: readonly [string, string, string];
  centerX: number;
  centerY: number;
}

export interface CacheFlowModel {
  sources: readonly CacheSource[];
  models: readonly CacheModel[];
  hitPct: number;
  deltaPts: number | null;
  globalStats: CacheFlowStats;
  sourceStats: Readonly<Record<string, CacheFlowStats>>;
  nodes: readonly CacheFlowNode[];
  ribbons: readonly CacheFlowRibbon[];
}
const TOP_PAD = 42;
const FLOW_PX = 112;

interface SlotSpec {
  id: string;
  label: string;
  value: number;
  sourceId?: string;
  tone: "primary" | "error";
  logo?: ReactNode;
}

const slot = (
  id: string,
  label: string,
  value: number,
  tone: "primary" | "error" = "primary",
): SlotSpec => ({
  id,
  label,
  value,
  tone,
});

function layoutCol(
  items: readonly SlotSpec[],
  col: 0 | 1 | 2 | 3,
  top: number,
  totalRef: number,
  gap: number,
) {
  if (items.length === 0) return [] as CacheFlowNode[];
  const ref = Math.max(1e-6, totalRef);
  const align: CacheFlowNode["align"] = col === 0 ? "left" : col === 3 ? "right" : "top";
  let y = top;
  return items.map((item) => {
    const scaled = (item.value / ref) * FLOW_PX;
    const height = item.tone === "error" ? Math.max(4, Math.min(8, scaled)) : Math.max(10, scaled);
    const node: CacheFlowNode = { ...item, col, x: CACHE_FLOW_COL_X[col], y, height, align };
    y += height + gap;
    return node;
  });
}

function takeSlot(map: Map<string, number>, n: CacheFlowNode, rate: number): [number, number] {
  const band = Math.max(1.5, n.height * (n.value > 0 ? rate / n.value : 0));
  const start = map.get(n.id) ?? n.y;
  map.set(n.id, start + band);
  return [start + band / 2, band];
}

type RibbonLink = readonly [
  string,
  [CacheFlowNode, CacheFlowNode],
  number,
  [string, string],
  ("primary" | "error")?,
];

function createCollector(nodes: readonly CacheFlowNode[]) {
  const outY = new Map(nodes.map((n) => [n.id, n.y]));
  const inY = new Map(nodes.map((n) => [n.id, n.y]));
  const list: CacheFlowRibbon[] = [];
  const push = (
    sourceId: string,
    [id, [from, to], rate, [title, sub], tone = "primary"]: RibbonLink,
  ) => {
    if (rate <= 0) return;
    const [y0, w0] = takeSlot(outY, from, rate);
    const [y1, w1] = takeSlot(inY, to, rate);
    const [x0, x1] = [from.x + 2, to.x - 2];
    const [cpx0, cpx1] = [x0 + (x1 - x0) * 0.48, x1 - (x1 - x0) * 0.48];
    const path = `M ${x0} ${y0} C ${cpx0} ${y0}, ${cpx1} ${y1}, ${x1} ${y1}`;
    const width = Math.max(2, Math.min(w0, w1));
    const [centerX, centerY] = [(x0 + x1) / 2, (y0 + y1) / 2];
    const tooltip = [title, `${fmtRate(rate)} /s`, sub] as const;
    list.push({
      id,
      sourceId,
      x0,
      y0,
      x1,
      y1,
      cpx0,
      cpx1,
      width,
      rate,
      tone,
      path,
      tooltip,
      centerX,
      centerY,
    });
  };
  return { list, push };
}

function appendModelRibbons(
  s: CacheSource,
  missRate: number,
  models: readonly CacheModel[],
  map: ReadonlyMap<string, CacheFlowNode>,
  push: (srcId: string, link: RibbonLink) => void,
  lb: CacheFlowLabels,
) {
  const [miss, ans, err] = [map.get("miss"), map.get("answered"), map.get("error")];
  if (!miss || !ans || !err) return;
  const sTag = `（${s.name}）`;
  for (const m of models) {
    const mNode = map.get(m.id);
    const br = missRate * m.share;
    if (!mNode || br <= 0) continue;
    push(s.id, [
      `model-${s.id}-${m.id}`,
      [miss, mNode],
      br,
      [`${lb.missNode} → ${m.name}${sTag}`, lb.ribbonModelShareSub(fmtPct(m.share * 100))],
    ]);
    push(s.id, [
      `ok-${s.id}-${m.id}`,
      [mNode, ans],
      br * (1 - m.errorRate),
      [
        `${m.name} → ${lb.answeredNode}${sTag}`,
        lb.ribbonAnsweredSub(fmtPct((1 - m.errorRate) * 100)),
      ],
    ]);
    push(s.id, [
      `err-${s.id}-${m.id}`,
      [mNode, err],
      br * m.errorRate,
      [`${m.name} → ${lb.errorNode}${sTag}`, lb.ribbonErrorSub(fmtPct(m.errorRate * 100))],
      "error",
    ]);
  }
}

function buildRibbons(
  sources: readonly CacheSource[],
  models: readonly CacheModel[],
  nodes: readonly CacheFlowNode[],
  totalRate: number,
  lb: CacheFlowLabels,
) {
  const map = new Map(nodes.map((n) => [n.id, n]));
  const [cached, miss, ans] = [map.get("cached"), map.get("miss"), map.get("answered")];
  if (!cached || !miss || !ans) return [] as CacheFlowRibbon[];
  const { list, push } = createCollector(nodes);
  for (const s of sources) {
    const src = map.get(s.id);
    if (!src) continue;
    const [hitR, missR] = [s.rate * s.hitRate, s.rate * (1 - s.hitRate)];
    const share = fmtPct(totalRate > 0 ? (hitR / totalRate) * 100 : 0);
    push(s.id, [
      `hit-${s.id}`,
      [src, cached],
      hitR,
      [`${s.name} → ${lb.cachedNode}`, lb.ribbonHitSub(fmtPct(s.hitRate * 100))],
    ]);
    push(s.id, [
      `cached-out-${s.id}`,
      [cached, ans],
      hitR,
      [`${lb.cachedNode} → ${lb.answeredNode}（${s.name}）`, lb.ribbonCachedOutSub(share)],
    ]);
    push(s.id, [
      `miss-${s.id}`,
      [src, miss],
      missR,
      [`${s.name} → ${lb.missNode}`, lb.ribbonMissSub(fmtPct((1 - s.hitRate) * 100))],
    ]);
    if (missR > 0) appendModelRibbons(s, missR, models, map, push, lb);
  }
  return list;
}

function buildNodes(
  sources: readonly CacheSource[],
  models: readonly CacheModel[],
  t: { hit: number; miss: number; ans: number; err: number },
  lb: CacheFlowLabels,
) {
  const totalRate = Math.max(1e-6, t.hit + t.miss);
  const sSpecs = sources.map((s) => ({
    ...slot(s.id, s.name, s.rate),
    sourceId: s.id,
    logo: s.logo,
  }));
  const col1 = layoutCol(
    [slot("cached", lb.cachedNode, t.hit), slot("miss", lb.missNode, t.miss)],
    1,
    TOP_PAD,
    totalRate,
    38,
  );
  // 模型列放在未命中柱垂直区间，为上方「缓存命中 -> 已响应」保留直通通道
  const mTop = col1[1] ? Math.max(TOP_PAD + 94, col1[1].y) : TOP_PAD + 106;
  const mSpecs = models.map((m) => ({ ...slot(m.id, m.name, t.miss * m.share), logo: m.logo }));
  const col3Specs = [
    slot("answered", lb.answeredNode, t.ans),
    slot("error", lb.errorNode, t.err, "error"),
  ];
  return [
    ...layoutCol(sSpecs, 0, TOP_PAD + 14, totalRate, sources.length > 4 ? 10 : 18),
    ...col1,
    ...layoutCol(mSpecs, 2, mTop, totalRate, models.length > 2 ? 16 : 30),
    ...layoutCol(col3Specs, 3, TOP_PAD, totalRate, 46),
  ];
}

function buildCacheFlowModel(
  rawSources: readonly CacheSource[],
  rawModels: readonly CacheModel[],
  prevHit: number | undefined,
  labels: CacheFlowLabels,
): CacheFlowModel {
  const sources = normalizeSources(rawSources, labels.othersName);
  const models = normalizeModels(rawModels, labels.othersName);
  const totalRate = sources.reduce((acc, s) => acc + s.rate, 0);
  const hit = sources.reduce((acc, s) => acc + s.rate * s.hitRate, 0);
  const miss = Math.max(0, totalRate - hit);
  const avgErr = models.reduce((acc, m) => acc + m.share * m.errorRate, 0);
  const err = miss * avgErr;
  const hitPct = totalRate > 0 ? (hit / totalRate) * 100 : 0;
  const sourceStats: Record<string, CacheFlowStats> = {};
  for (const s of sources) {
    const toModel = s.rate * (1 - s.hitRate);
    const errorPct = s.rate > 0 ? ((toModel * avgErr) / s.rate) * 100 : 0;
    sourceStats[s.id] = { requestsPerSec: s.rate, toModelPerSec: toModel, errorPct };
  }
  const nodes = buildNodes(
    sources,
    models,
    { hit, miss, ans: Math.max(0, totalRate - err), err },
    labels,
  );
  const errorPct = totalRate > 0 ? (err / totalRate) * 100 : 0;
  return {
    sources,
    models,
    hitPct,
    deltaPts: prevHit !== undefined ? hitPct - clamp01(prevHit) * 100 : null,
    globalStats: { requestsPerSec: totalRate, toModelPerSec: miss, errorPct },
    sourceStats,
    nodes,
    ribbons: buildRibbons(sources, models, nodes, totalRate, labels),
  };
}
const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"] as const;
const PIXEL_OPACITIES = [0.22, 0.56, 0.96] as const;

interface CacheRollingValueProps {
  value: string;
  className?: string;
  digitClassName?: string;
  reducedMotion?: boolean;
}

function CacheRollingValue(p: CacheRollingValueProps) {
  const chars = Array.from(p.value);
  return (
    <span className={cn("inline-flex items-baseline tabular-nums", p.className)}>
      <span className="sr-only">{p.value}</span>
      <span aria-hidden="true" className="inline-flex items-baseline">
        {chars.map((ch, idx) => {
          if (ch < "0" || ch > "9") {
            return (
              <span key={`sep-${idx}-${ch}`} className="inline-block leading-none">
                {ch}
              </span>
            );
          }
          return (
            <span
              key={`slot-${chars.length - idx}`}
              className="inline-block h-[1em] overflow-hidden align-top leading-none"
            >
              <span
                style={{ transform: `translateY(-${Number(ch)}0%)` }}
                className={cn(
                  "flex flex-col leading-none will-change-transform",
                  !p.reducedMotion &&
                    "transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0.24,1)]",
                  p.digitClassName,
                )}
              >
                {DIGITS.map((d) => (
                  <span key={d} className="block h-[1em] leading-none">
                    {d}
                  </span>
                ))}
              </span>
            </span>
          );
        })}
      </span>
    </span>
  );
}

const hashSeed = (seed: string): number => {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

interface CachePixelMarkProps {
  seed: string;
  className?: string;
}

function CachePixelMark(p: CachePixelMarkProps) {
  const hash = hashSeed(p.seed || "semantic-cache");
  const cells = Array.from({ length: 9 }, (_, i) => {
    const bit = (hash >>> (i * 3)) & 7;
    const level = i === 4 ? 2 : bit % 4 === 0 ? -1 : bit % 3;
    return {
      x: 1 + (i % 3) * 5,
      y: 1 + Math.floor(i / 3) * 5,
      opacity: level < 0 ? 0.14 : PIXEL_OPACITIES[level],
    };
  });
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={cn("shrink-0", p.className)}
    >
      {cells.map((cell, idx) => (
        <rect
          key={idx}
          x={cell.x}
          y={cell.y}
          width="4"
          height="4"
          rx="1"
          fill="var(--ui-palette-blue)"
          fillOpacity={cell.opacity}
        />
      ))}
    </svg>
  );
}

interface CacheRangeTabsProps {
  ranges: readonly CacheRange[];
  value: string;
  surface: CacheFlowSurface;
  ariaLabel: string;
  onChange: (id: string) => void;
}

function nextRangeIndex(key: string, current: number, total: number): number | null {
  if (key === "ArrowRight") return (current + 1) % total;
  if (key === "ArrowLeft") return (current - 1 + total) % total;
  if (key === "Home") return 0;
  if (key === "End") return total - 1;
  return null;
}

function CacheRangeTabs(p: CacheRangeTabsProps) {
  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    const nextIdx = nextRangeIndex(e.key, idx, p.ranges.length);
    if (nextIdx === null) return;
    e.preventDefault();
    const target = p.ranges[nextIdx];
    if (!target) return;
    p.onChange(target.id);
    e.currentTarget.parentElement
      ?.querySelectorAll<HTMLButtonElement>('[role="radio"]')
      ?.[nextIdx]?.focus();
  };

  return (
    <div role="radiogroup" aria-label={p.ariaLabel} className={cacheFlowRangeGroupClass(p.surface)}>
      {p.ranges.map((item, idx) => {
        const active = item.id === p.value;
        return (
          <button
            key={item.id}
            type="button"
            // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
            role="radio"
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            onClick={() => p.onChange(item.id)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={cacheFlowRangeTabClass(p.surface, active)}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

interface CacheSourceChipsProps {
  sources: readonly CacheSource[];
  selectedSource: string | null;
  labels: CacheFlowLabels;
  onToggleSource: (id: string) => void;
}

function CacheSourceChips(p: CacheSourceChipsProps) {
  const activeObj = p.sources.find((s) => s.id === p.selectedSource);
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      {/* oxlint-disable-next-line jsx-a11y/prefer-tag-over-role */}
      <div role="group" aria-label={p.labels.sourceFilterLabel} className="flex flex-wrap gap-1.5">
        {p.sources.map((src) => {
          const active = src.id === p.selectedSource;
          return (
            <button
              key={src.id}
              type="button"
              aria-pressed={active}
              onClick={() => p.onToggleSource(src.id)}
              className={cacheFlowChipClass(active)}
            >
              {src.logo ? <span className="inline-flex shrink-0">{src.logo}</span> : null}
              <span>{src.name}</span>
            </button>
          );
        })}
      </div>
      <span className="text-[11.5px] text-muted-foreground">
        {activeObj ? p.labels.sourceFocusHint(activeObj.name) : p.labels.sourceAllHint}
      </span>
    </div>
  );
}

interface CacheStatCardsProps {
  stats: CacheFlowStats;
  surface: CacheFlowSurface;
  reducedMotion: boolean;
  labels: CacheFlowLabels;
}

function CacheStatCards(p: CacheStatCardsProps) {
  const cards = [
    { key: "req", label: p.labels.requestsPerSec, value: `${fmtRate(p.stats.requestsPerSec)} /s` },
    { key: "model", label: p.labels.toModelPerSec, value: `${fmtRate(p.stats.toModelPerSec)} /s` },
    { key: "err", label: p.labels.errorPct, value: `${fmtPct(p.stats.errorPct)}%` },
  ];
  return (
    <div className="grid grid-cols-1 gap-2 @[440px]/cfl:grid-cols-3">
      {cards.map((card) => (
        <div key={card.key} data-cfl-stat={card.key} className={cacheFlowStatCardClass(p.surface)}>
          <span className="text-[11.5px] text-muted-foreground">{card.label}</span>
          <CacheRollingValue
            value={card.value}
            reducedMotion={p.reducedMotion}
            className="text-lg leading-6 font-semibold tracking-[-0.015em] text-foreground"
          />
        </div>
      ))}
    </div>
  );
}
const CELL = 2.6;
const STEP = 5.5;
const BLUE_STEPS = [0.24, 0.56, 0.92] as const;
const RED_STEPS = [0.24, 0.5, 0.78, 0.96] as const;

interface GridCell {
  x: number;
  y: number;
  t: number;
  ribbonIndex: number;
}

interface PaletteRgb {
  blue: string;
  red: string;
  muted: string;
}

const isDimmedNode = (n: CacheFlowNode, focusId: string | null) =>
  focusId !== null && n.col === 0 && n.sourceId !== focusId;

function sampleRibbonCells(ribbons: readonly CacheFlowRibbon[]): GridCell[] {
  const out: GridCell[] = [];
  ribbons.forEach((r, ribbonIndex) => {
    const seen = new Set<number>();
    const halfW = r.tone === "error" ? 0 : Math.max(0, r.width / 2 - 1);
    const steps = Math.max(20, Math.ceil((r.x1 - r.x0) / 3));
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const gx = Math.round(cubicAt(r.x0, r.cpx0, r.cpx1, r.x1, t) / STEP) * STEP;
      const cy = cubicAt(r.y0, r.y0, r.y1, r.y1, t);
      const yMin = Math.round((cy - halfW) / STEP) * STEP;
      const yMax = Math.round((cy + halfW) / STEP) * STEP;
      for (let gy = yMin; gy <= yMax; gy += STEP) {
        if (gy < 0 || gy > CACHE_FLOW_HEIGHT - CELL) continue;
        const key = Math.round(gx) * 1000 + Math.round(gy);
        if (seen.has(key)) continue;
        seen.add(key);
        out.push({ x: gx, y: gy, t, ribbonIndex });
      }
    }
  });
  return out;
}

function pulseLevel(t: number, head: number, levels: readonly number[]): number {
  const dist = head >= t ? head - t : head - t + 1;
  if (dist > 0.11) return 0;
  return levels[Math.min(levels.length - 1, Math.floor((1 - dist / 0.11) * levels.length))] ?? 0;
}

function drawCell(
  ctx: CanvasRenderingContext2D,
  c: GridCell,
  r: CacheFlowRibbon,
  palette: PaletteRgb,
  dimmed: boolean,
  sec: number,
) {
  const isErr = r.tone === "error";
  const baseAlpha = isErr ? (dimmed ? 0.08 : 0.24) : dimmed ? 0.025 : 0.055;
  ctx.fillStyle = `rgba(${isErr ? palette.red : palette.muted}, ${baseAlpha})`;
  ctx.fillRect(c.x, c.y, CELL, CELL);
  const speed = isErr ? 0.26 : 0.18 + (Math.round(c.y) % 3) * 0.035;
  const head = (sec * speed + ((Math.round(c.y * 7) * 0.173 + c.ribbonIndex * 0.29) % 1)) % 1;
  const steps = isErr ? RED_STEPS : BLUE_STEPS;
  const alpha = Math.max(pulseLevel(c.t, head, steps), pulseLevel(c.t, (head + 0.5) % 1, steps));
  if (alpha <= 0) return;
  ctx.fillStyle = `rgba(${isErr ? palette.red : palette.blue}, ${dimmed ? alpha * 0.18 : alpha})`;
  ctx.fillRect(c.x, c.y, CELL, CELL);
}

function drawPixelFlow(
  ctx: CanvasRenderingContext2D,
  cells: readonly GridCell[],
  ribbons: readonly CacheFlowRibbon[],
  palette: PaletteRgb,
  focusSourceId: string | null,
  nowMs: number,
) {
  ctx.clearRect(0, 0, CACHE_FLOW_WIDTH, CACHE_FLOW_HEIGHT);
  const sec = nowMs / 1000;
  for (const c of cells) {
    const r = ribbons[c.ribbonIndex];
    if (!r) continue;
    drawCell(ctx, c, r, palette, focusSourceId !== null && r.sourceId !== focusSourceId, sec);
  }
}

function mountPixelCanvas(
  canvas: HTMLCanvasElement,
  cells: readonly GridCell[],
  ribbons: readonly CacheFlowRibbon[],
  focusSourceId: string | null,
  reducedMotion: boolean,
): () => void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  [canvas.width, canvas.height] = [CACHE_FLOW_WIDTH * dpr, CACHE_FLOW_HEIGHT * dpr];
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const css = getComputedStyle(canvas);
  const palette: PaletteRgb = {
    blue: readCssRgb(css, "--ui-palette-blue", "1, 144, 254"),
    red: readCssRgb(css, "--ui-destructive", "170, 36, 5"),
    muted: readCssRgb(css, "--ui-foreground", "23, 23, 23"),
  };
  let [inView, rafId] = [true, 0];
  const tick = (ts: number) => {
    if (!inView || document.visibilityState === "hidden") {
      rafId = 0;
      return;
    }
    drawPixelFlow(ctx, cells, ribbons, palette, focusSourceId, ts);
    rafId = window.requestAnimationFrame(tick);
  };
  const resume = () => {
    if (reducedMotion || rafId !== 0 || !inView || document.visibilityState === "hidden") return;
    rafId = window.requestAnimationFrame(tick);
  };
  drawPixelFlow(ctx, cells, ribbons, palette, focusSourceId, 1200);
  resume();
  const obs =
    typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver((es) => {
          inView = es.some((e) => e.isIntersecting);
          resume();
        })
      : null;
  obs?.observe(canvas);
  document.addEventListener("visibilitychange", resume);
  return () => {
    if (rafId !== 0) window.cancelAnimationFrame(rafId);
    obs?.disconnect();
    document.removeEventListener("visibilitychange", resume);
  };
}

function getTagStyle(n: CacheFlowNode) {
  const top = n.align === "top";
  const x = top ? n.x : n.align === "left" ? n.x - 10 : n.x + 10;
  const y = top ? Math.max(4, n.y - 6) : n.y + n.height / 2;
  const tr = top
    ? "translate(-50%, -100%)"
    : n.align === "left"
      ? "translate(-100%, -50%)"
      : "translate(0, -50%)";
  return {
    left: `${(x / CACHE_FLOW_WIDTH) * 100}%`,
    top: `${(y / CACHE_FLOW_HEIGHT) * 100}%`,
    transform: tr,
  };
}

interface CacheRibbonTooltipProps {
  ribbon: CacheFlowRibbon;
}

function CacheRibbonTooltip({ ribbon }: CacheRibbonTooltipProps) {
  const left = Math.min(78, Math.max(22, (ribbon.centerX / CACHE_FLOW_WIDTH) * 100));
  const nearTop = ribbon.centerY < 76;
  const top = ((ribbon.centerY + (nearTop ? 14 : -12)) / CACHE_FLOW_HEIGHT) * 100;
  const transform = nearTop ? "translate(-50%, 0)" : "translate(-50%, -100%)";
  return (
    <div
      data-cfl-tooltip=""
      style={{ left: `${left}%`, top: `${top}%`, transform }}
      className={cacheFlowTooltipClass}
    >
      <span className="font-medium text-foreground">{ribbon.tooltip[0]}</span>
      <span className="font-semibold text-foreground tabular-nums">{ribbon.tooltip[1]}</span>
      <span className="text-[11px] text-muted-foreground">{ribbon.tooltip[2]}</span>
    </div>
  );
}

interface CacheFlowPlotProps {
  nodes: readonly CacheFlowNode[];
  ribbons: readonly CacheFlowRibbon[];
  focusSourceId: string | null;
  hoveredRibbon: CacheFlowRibbon | null;
  reducedMotion: boolean;
  chartAriaLabel: string;
  onHoverRibbon: (ribbon: CacheFlowRibbon | null) => void;
}

function CacheSvgLayer(p: Omit<CacheFlowPlotProps, "hoveredRibbon" | "reducedMotion">) {
  return (
    <svg
      viewBox={`0 0 ${CACHE_FLOW_WIDTH} ${CACHE_FLOW_HEIGHT}`}
      preserveAspectRatio="none"
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
      role="img"
      aria-label={p.chartAriaLabel}
      className="absolute inset-0 size-full overflow-visible"
    >
      {p.nodes.map((n) => (
        <rect
          key={n.id}
          data-cfl-bar={n.id}
          x={n.x - 1.5}
          y={n.y}
          width={3}
          height={n.height}
          rx={1.5}
          fill={n.tone === "error" ? "var(--ui-destructive)" : "var(--ui-palette-blue)"}
          className={cn(
            "transition-opacity duration-200",
            isDimmedNode(n, p.focusSourceId) && "opacity-25",
          )}
        />
      ))}
      {p.ribbons.map((r) => (
        <path
          key={r.id}
          data-cfl-ribbon={r.id}
          data-source-id={r.sourceId}
          d={r.path}
          fill="none"
          stroke="transparent"
          strokeWidth={Math.max(8, r.width)}
          className="cursor-pointer"
          onMouseEnter={() => p.onHoverRibbon(r)}
          onMouseLeave={() => p.onHoverRibbon(null)}
        />
      ))}
    </svg>
  );
}

function CacheFlowPlot(p: CacheFlowPlotProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cells = useMemo(() => sampleRibbonCells(p.ribbons), [p.ribbons]);

  useEffect(() => {
    // JSDOM 未实现 Canvas 2D 上下文，直接跳过避免测试输出警告
    if (typeof navigator !== "undefined" && /jsdom/i.test(navigator.userAgent)) return;
    if (!canvasRef.current) return;
    return mountPixelCanvas(canvasRef.current, cells, p.ribbons, p.focusSourceId, p.reducedMotion);
  }, [cells, p.ribbons, p.focusSourceId, p.reducedMotion]);

  return (
    <div className="relative aspect-[740/240] min-h-[210px] w-full select-none">
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full"
      />
      <CacheSvgLayer
        nodes={p.nodes}
        ribbons={p.ribbons}
        focusSourceId={p.focusSourceId}
        chartAriaLabel={p.chartAriaLabel}
        onHoverRibbon={p.onHoverRibbon}
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {p.nodes.map((n) => (
          <span
            key={n.id}
            style={getTagStyle(n)}
            className={cn("absolute", cacheFlowTagClass(n.tone, isDimmedNode(n, p.focusSourceId)))}
          >
            {n.logo ? <span className="inline-flex shrink-0">{n.logo}</span> : null}
            <span>{n.label}</span>
          </span>
        ))}
      </div>
      {p.hoveredRibbon ? <CacheRibbonTooltip ribbon={p.hoveredRibbon} /> : null}
    </div>
  );
}
const firstDef = <T,>(...vals: readonly (T | undefined)[]): T | undefined =>
  vals.find((v) => v !== undefined);

interface ResolvedCacheInput {
  title: ReactNode;
  subtitle: ReactNode;
  agent: string;
  ranges: readonly CacheRange[];
  activeRangeId: string;
  activeRangeObj?: CacheRange;
  sources: readonly CacheSource[];
  models: readonly CacheModel[];
  previousHitRate?: number;
}

function resolveCacheInput(
  raw: CacheFlowProps<unknown>,
  adapted: CacheFlowData,
  ranges: readonly CacheRange[],
  activeRangeId: string,
): ResolvedCacheInput {
  const activeRangeObj = ranges.find((r) => r.id === activeRangeId) ?? ranges[0];
  const snap = activeRangeObj ? activeRangeObj.snapshot : undefined;
  return {
    title: firstDef<ReactNode>(raw.title, adapted.title, "语义缓存分流"),
    subtitle: firstDef<ReactNode>(raw.subtitle, adapted.subtitle, "多渠道实时命中与模型路由"),
    agent: firstDef(raw.agent, adapted.agent) ?? "semantic-cache-router",
    ranges,
    activeRangeId: activeRangeObj ? activeRangeObj.id : activeRangeId,
    activeRangeObj,
    sources: firstDef(snap?.sources, raw.sources, adapted.sources) ?? [],
    models: firstDef(snap?.models, raw.models, adapted.models) ?? [],
    previousHitRate: firstDef(snap?.previousHitRate, raw.previousHitRate, adapted.previousHitRate),
  };
}

function resolveEffectiveSource(
  rawSel: string | null,
  sources: readonly CacheSource[],
): string | null {
  if (!rawSel) return null;
  return sources.some((s) => s.id === rawSel) ? rawSel : null;
}

function useCacheFlowController<TSource>(props: CacheFlowProps<TSource>, labels: CacheFlowLabels) {
  const raw = props as CacheFlowProps<unknown>;
  const adapted = useAdaptedData<CacheFlowData, TSource>(props) ?? {};
  const ranges = firstDef(raw.ranges, adapted.ranges) ?? [];
  const firstId = ranges[0] ? ranges[0].id : "";
  const [innerRange, setInnerRange] = useState(raw.defaultRange ?? firstId);
  const [innerSource, setInnerSource] = useState<string | null>(raw.defaultSelectedSource ?? null);
  const [hoveredRibbon, setHoveredRibbon] = useState<CacheFlowRibbon | null>(null);

  const rangeId = firstDef(raw.range, innerRange || undefined, firstId) ?? "";
  const resolved = resolveCacheInput(raw, adapted, ranges, rangeId);
  const { sources, models, previousHitRate } = resolved;
  const model = useMemo(
    () => buildCacheFlowModel(sources, models, previousHitRate, labels),
    [sources, models, previousHitRate, labels],
  );
  const rawSel = raw.selectedSource === undefined ? innerSource : raw.selectedSource;

  return {
    resolved,
    model,
    selectedSource: resolveEffectiveSource(rawSel, model.sources),
    hoveredRibbon,
    setHoveredRibbon,
    isEmpty: model.sources.length === 0 || model.models.length === 0,
    handleRangeChange: (nextId: string) => {
      if (raw.range === undefined) setInnerRange(nextId);
      setHoveredRibbon(null);
      raw.onRangeChange?.(nextId);
    },
    handleSourceToggle: (id: string) => {
      const next = rawSel === id ? null : id;
      if (raw.selectedSource === undefined) setInnerSource(next);
      raw.onSelectedSourceChange?.(next);
    },
  };
}

interface CacheFlowBodyProps {
  model: CacheFlowModel;
  resolved: ResolvedCacheInput;
  selectedSource: string | null;
  hoveredRibbon: CacheFlowRibbon | null;
  surface: CacheFlowSurface;
  reducedMotion: boolean;
  labels: CacheFlowLabels;
  onRangeChange: (id: string) => void;
  onToggleSource: (id: string) => void;
  onHoverRibbon: (ribbon: CacheFlowRibbon | null) => void;
}

function CacheFlowHeader(
  p: Pick<CacheFlowBodyProps, "resolved" | "surface" | "labels" | "onRangeChange">,
) {
  const { resolved } = p;
  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5">
      <div className="flex min-w-0 items-center gap-2">
        <CachePixelMark seed={resolved.agent} />
        <h2 className="m-0 truncate text-[14px] leading-5 font-medium text-foreground">
          {resolved.title}
        </h2>
        {resolved.subtitle ? (
          <>
            <span aria-hidden="true" className="h-3.5 w-px shrink-0 bg-border-strong" />
            <span className="truncate text-xs text-muted-foreground">{resolved.subtitle}</span>
          </>
        ) : null}
      </div>
      {resolved.ranges.length > 0 ? (
        <CacheRangeTabs
          ranges={resolved.ranges}
          value={resolved.activeRangeId}
          surface={p.surface}
          ariaLabel={p.labels.rangeGroupLabel}
          onChange={p.onRangeChange}
        />
      ) : null}
    </div>
  );
}

function CacheFlowHero(
  p: Pick<CacheFlowBodyProps, "model" | "resolved" | "surface" | "reducedMotion" | "labels">,
) {
  const { deltaPts } = p.model;
  const deltaText =
    deltaPts === null
      ? null
      : `${deltaPts >= 0 ? "+" : ""}${deltaPts.toFixed(1)} ${p.labels.deltaUnit}`;
  const periodLong = p.resolved.activeRangeObj?.long;
  return (
    <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2">
      <div className="flex flex-wrap items-baseline gap-2.5">
        <CacheRollingValue
          value={`${fmtPct(p.model.hitPct)}%`}
          reducedMotion={p.reducedMotion}
          className="text-[30px] leading-9 font-semibold tracking-[-0.025em] text-foreground"
        />
        {deltaText !== null ? (
          <span className={cacheFlowDeltaClass(p.surface, (deltaPts ?? 0) >= 0)}>{deltaText}</span>
        ) : null}
        {periodLong ? (
          <span className="text-xs text-muted-foreground">
            {p.labels.periodCompare(periodLong)}
          </span>
        ) : null}
      </div>
      <span className="text-xs text-muted-foreground">{p.labels.hitRateLabel}</span>
    </div>
  );
}

function CacheFlowBody(p: CacheFlowBodyProps) {
  const stats = (p.selectedSource && p.model.sourceStats[p.selectedSource]) || p.model.globalStats;
  return (
    <div className="flex flex-col">
      <CacheFlowHeader
        resolved={p.resolved}
        surface={p.surface}
        labels={p.labels}
        onRangeChange={p.onRangeChange}
      />
      <CacheFlowHero
        model={p.model}
        resolved={p.resolved}
        surface={p.surface}
        reducedMotion={p.reducedMotion}
        labels={p.labels}
      />
      <div className="mt-2">
        <CacheFlowPlot
          nodes={p.model.nodes}
          ribbons={p.model.ribbons}
          focusSourceId={p.hoveredRibbon?.sourceId ?? p.selectedSource}
          hoveredRibbon={p.hoveredRibbon}
          reducedMotion={p.reducedMotion}
          chartAriaLabel={p.labels.chartAriaLabel}
          onHoverRibbon={p.onHoverRibbon}
        />
      </div>
      <div className="mt-2.5 flex flex-col gap-3">
        <CacheSourceChips
          sources={p.model.sources}
          selectedSource={p.selectedSource}
          labels={p.labels}
          onToggleSource={p.onToggleSource}
        />
        <CacheStatCards
          stats={stats}
          surface={p.surface}
          reducedMotion={p.reducedMotion}
          labels={p.labels}
        />
      </div>
    </div>
  );
}

export function CacheFlow<TSource = CacheFlowData>(props: CacheFlowProps<TSource>) {
  const sectionId = useId();
  const surface = props.surface ?? "clean";
  const reducedMotion = Boolean(useReducedMotion());
  const labels = useMemo(() => ({ ...DEFAULT_CACHE_FLOW_LABELS, ...props.labels }), [props.labels]);
  const ctrl = useCacheFlowController(props, labels);

  return (
    <section
      aria-label={props.label ?? `${labels.regionLabel} ${sectionId}`}
      data-surface={surface}
      className={cacheFlowRootClass(surface, props.className)}
      {...pickCacheSectionAttrs(props as CacheFlowProps<unknown>)}
    >
      <DataState
        status={resolveDataStatus(props.status, ctrl.isEmpty)}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={5}
        className="w-full"
      >
        <CacheFlowBody
          model={ctrl.model}
          resolved={ctrl.resolved}
          selectedSource={ctrl.selectedSource}
          hoveredRibbon={ctrl.hoveredRibbon}
          surface={surface}
          reducedMotion={reducedMotion}
          labels={labels}
          onRangeChange={ctrl.handleRangeChange}
          onToggleSource={ctrl.handleSourceToggle}
          onHoverRibbon={ctrl.setHoveredRibbon}
        />
      </DataState>
    </section>
  );
}
