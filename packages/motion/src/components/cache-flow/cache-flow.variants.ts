import { cn } from "@matt-ui/utils";
import type { ComponentProps } from "react";
import type {
  CacheFlowLabels,
  CacheFlowProps,
  CacheFlowSurface,
  CacheModel,
  CacheSource,
} from "./cache-flow.types.js";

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
