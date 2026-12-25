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
import { CircleDollarSign, Clock, FileText, Folder, Inbox, Mail, Webhook } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type RefObject,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const MCAS_COLORS: Record<ModelCascadeTone | "wireIdle", string> = {
  blue: "var(--ui-palette-blue)",
  purple: "var(--ui-palette-purple)",
  pink: "var(--ui-palette-pink)",
  wireIdle: "var(--ui-border-strong)",
};

export const DEFAULT_MODEL_CASCADE_LABELS: ModelCascadeLabels = {
  loading: "正在加载模型级联拓扑",
  empty: "暂无级联请求记录",
  error: "模型级联数据加载失败",
  retry: "重试",
  regionLabel: "模型级联路由拓扑",
  defaultSourceName: "财务归档夹",
  defaultArrived: "刚刚到达",
  emptyRequestTitle: "等待新票据到达",
  emptyRequestBody: "新单据进入后将在此展示正文摘要、结算字段与最终落点层级。",
  pendingOutput: "status: pending",
  costPer1kFormat: (amount) => `${amount} / 1k`,
  costEachFormat: (amount) => `${amount} / 单`,
  costPer1kMetric: "每千次成本",
  medianTimeMetric: "中位耗时",
  savedMetric: "节省成本",
  versusLabel: (value) => `对比 ${value}`,
};

export const mcasRootClass = (className?: string) =>
  cn(
    "@container/mcas relative box-border w-full max-w-[772px] min-w-0 font-sans text-foreground antialiased [&_*]:box-border",
    className,
  );

export const mcasStageGridClass =
  "relative grid w-full grid-cols-[minmax(0,0.9fr)_minmax(0,1.45fr)] gap-x-12 gap-y-[22px] @max-[640px]/mcas:grid-cols-1 @max-[640px]/mcas:gap-y-4";

const ACTIVE_CLEAN_GLOW: Record<ModelCascadeTone, string> = {
  blue: "shadow-[0_0_0_1px_color-mix(in_srgb,var(--ui-palette-blue)_38%,transparent),0_4px_18px_-6px_color-mix(in_srgb,var(--ui-palette-blue)_26%,transparent)]",
  purple:
    "shadow-[0_0_0_1px_color-mix(in_srgb,var(--ui-palette-purple)_38%,transparent),0_4px_18px_-6px_color-mix(in_srgb,var(--ui-palette-purple)_26%,transparent)]",
  pink: "shadow-[0_0_0_1px_color-mix(in_srgb,var(--ui-palette-pink)_38%,transparent),0_4px_18px_-6px_color-mix(in_srgb,var(--ui-palette-pink)_26%,transparent)]",
};

const ACTIVE_CLASSIC_GLOW: Record<ModelCascadeTone, string> = {
  blue: "border-palette-blue/55 shadow-[0_0_0_1px_color-mix(in_srgb,var(--ui-palette-blue)_24%,transparent),0_4px_14px_-6px_color-mix(in_srgb,var(--ui-palette-blue)_28%,transparent)]",
  purple:
    "border-palette-purple/55 shadow-[0_0_0_1px_color-mix(in_srgb,var(--ui-palette-purple)_24%,transparent),0_4px_14px_-6px_color-mix(in_srgb,var(--ui-palette-purple)_28%,transparent)]",
  pink: "border-palette-pink/55 shadow-[0_0_0_1px_color-mix(in_srgb,var(--ui-palette-pink)_24%,transparent),0_4px_14px_-6px_color-mix(in_srgb,var(--ui-palette-pink)_28%,transparent)]",
};

export const mcasCardClass = (
  surface: ModelCascadeSurface,
  active = false,
  tone: ModelCascadeTone = "blue",
) =>
  cn(
    "relative z-1 min-w-0 rounded-2xl bg-card text-card-foreground transition-[box-shadow,border-color] duration-(--ui-duration-fast) motion-reduce:transition-none",
    surface === "classic"
      ? "border border-border shadow-xs"
      : "border-0 shadow-[0_0_0_0.5px_var(--ui-border),0_2px_10px_-4px_rgba(0,0,0,0.08)]",
    active && (surface === "classic" ? ACTIVE_CLASSIC_GLOW[tone] : ACTIVE_CLEAN_GLOW[tone]),
  );

export const mcasSummaryTileClass = (surface: ModelCascadeSurface) =>
  cn(
    "relative z-1 min-w-0 rounded-xl bg-card px-3 py-2.5 text-card-foreground",
    surface === "classic"
      ? "border border-border shadow-xs"
      : "border-0 shadow-[0_0_0_0.5px_var(--ui-border),0_2px_8px_-4px_rgba(0,0,0,0.07)]",
  );

export const mcasStateWrapClass = (surface: ModelCascadeSurface) =>
  cn(
    "w-full rounded-2xl bg-card",
    surface === "classic"
      ? "border border-border shadow-xs"
      : "shadow-[0_0_0_0.5px_var(--ui-border)]",
  );

export const MCAS_TONE_FILL: Record<ModelCascadeTone, string> = {
  blue: "bg-palette-blue",
  purple: "bg-palette-purple",
  pink: "bg-palette-pink",
};

export const MCAS_TONE_ICON_BOX: Record<ModelCascadeTone, string> = {
  blue: "inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--ui-palette-blue)_11%,transparent)]",
  purple:
    "inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--ui-palette-purple)_11%,transparent)]",
  pink: "inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--ui-palette-pink)_11%,transparent)]",
};

export const MCAS_TONE_PILL: Record<ModelCascadeTone, string> = {
  blue: "inline-flex shrink-0 items-center rounded-md bg-[color-mix(in_srgb,var(--ui-palette-blue)_11%,transparent)] px-1.5 py-0.5 text-[11px] leading-4 font-semibold text-info",
  purple:
    "inline-flex shrink-0 items-center rounded-md bg-[color-mix(in_srgb,var(--ui-palette-purple)_11%,transparent)] px-1.5 py-0.5 text-[11px] leading-4 font-semibold text-[color-mix(in_srgb,var(--ui-palette-purple)_74%,var(--ui-foreground))]",
  pink: "inline-flex shrink-0 items-center rounded-md bg-[color-mix(in_srgb,var(--ui-palette-pink)_11%,transparent)] px-1.5 py-0.5 text-[11px] leading-4 font-semibold text-commit-release",
};

export const MCAS_CLS = {
  incomingSlot:
    "col-start-1 row-start-1 row-end-4 self-center @max-[640px]/mcas:col-auto @max-[640px]/mcas:row-auto",
  tierSlot: "col-start-2 @max-[640px]/mcas:col-auto",
  summarySlot:
    "col-start-2 m-0 grid grid-cols-3 gap-2.5 @max-[640px]/mcas:col-auto @max-[480px]/mcas:grid-cols-1",
  sourceIconBox:
    "inline-flex size-7 shrink-0 items-center justify-center rounded-lg border border-border/70 bg-info-soft text-info",
  eventBox: "mt-3 min-h-[96px] rounded-lg bg-secondary/55 p-3",
  settledBar:
    "mt-2.5 flex h-9 items-center gap-2 rounded-lg border border-border/60 bg-secondary/45 px-2.5",
  metaPill:
    "inline-flex shrink-0 items-center gap-1 rounded-md bg-secondary/80 px-1.5 py-0.5 font-mono text-[11px] leading-4 text-muted-foreground tabular-nums",
  shareOutput:
    "min-w-[38px] shrink-0 text-right font-mono text-sm leading-5 font-semibold text-foreground tabular-nums",
  matrixStrip:
    "mt-2.5 flex min-h-[52px] flex-wrap content-start gap-[2px] rounded-lg bg-secondary/55 p-2",
  squareBase: "block size-[7px] shrink-0 rounded-[1.5px]",
  metricTerm: "text-[11px] leading-4 text-muted-foreground",
  metricValueRow: "mt-1 m-0 flex flex-wrap items-baseline gap-1.5",
  metricMain: "font-mono text-sm leading-5 font-semibold text-foreground tabular-nums",
  metricSaved: "font-mono text-sm leading-5 font-semibold text-success tabular-nums",
  metricSub: "font-mono text-[11px] leading-4 text-muted-foreground tabular-nums",
} as const;

const OWNED_KEYS = new Set(
  "data,adapter,status,error,onRetry,loadingState,emptyState,errorState,surface,baseline,window,labels,className".split(
    ",",
  ),
);

export const pickDataStateProps = (props: ModelCascadeProps<unknown>) => ({
  error: props.error,
  onRetry: props.onRetry,
  loadingState: props.loadingState,
  emptyState: props.emptyState,
  errorState: props.errorState,
});

export const omitModelCascadeProps = (
  props: ModelCascadeProps<unknown>,
): Omit<ComponentProps<"div">, "children"> => {
  const attrs: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(props)) {
    if (!OWNED_KEYS.has(key)) attrs[key] = value;
  }
  return attrs as Omit<ComponentProps<"div">, "children">;
};
export type ModelCascadeSurface = "clean" | "classic";
export type ModelCascadeSourceIcon = "folder" | "mail" | "inbox" | "webhook" | "file";
export type ModelCascadeTierKind = "model" | "person";
export type ModelCascadeTone = "blue" | "purple" | "pink";

export interface ModelCascadeTier {
  id: string;
  name: string;
  subtitle: string;
  kind?: ModelCascadeTierKind;
  tone?: ModelCascadeTone;
  latencyMs: number;
  costPer1k: number;
}

export interface ModelCascadeRequest {
  id: string;
  tierId: string;
  output?: string;
  sourceName?: string;
  sourceIcon?: ModelCascadeSourceIcon;
  arrivedLabel?: string;
  title?: string;
  body?: string;
}

export interface ModelCascadeBaselineSpec {
  costPer1k: number;
  latencyMs: number;
}

export type ModelCascadeBaseline = string | ModelCascadeBaselineSpec;

export interface ModelCascadeData {
  tiers: readonly ModelCascadeTier[];
  requests: readonly ModelCascadeRequest[];
  latest?: ModelCascadeRequest;
}

export interface ModelCascadeLabels extends DataStateLabels {
  regionLabel: string;
  defaultSourceName: string;
  defaultArrived: string;
  emptyRequestTitle: string;
  emptyRequestBody: string;
  pendingOutput: string;
  costPer1kFormat: (amount: string) => string;
  costEachFormat: (amount: string) => string;
  costPer1kMetric: string;
  medianTimeMetric: string;
  savedMetric: string;
  versusLabel: (value: string) => string;
}

export interface ModelCascadeBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  surface?: ModelCascadeSurface;
  baseline?: ModelCascadeBaseline;
  window?: number;
  labels?: Partial<ModelCascadeLabels>;
}

export type ModelCascadeProps<TSource = ModelCascadeData> = ModelCascadeBaseProps &
  DataSourceProps<ModelCascadeData, TSource>;

export interface ModelCascadeSquare {
  id: string;
  opacity: number;
  isLatest: boolean;
}

export interface ModelCascadeTierStat {
  tier: ModelCascadeTier;
  index: number;
  kind: ModelCascadeTierKind;
  tone: ModelCascadeTone;
  count: number;
  sharePct: number;
  squares: readonly ModelCascadeSquare[];
  active: boolean;
  traversed: boolean;
}

export interface ModelCascadeMetrics {
  total: number;
  costPer1k: number;
  baselineCostPer1k: number;
  medianLatencyMs: number;
  baselineLatencyMs: number;
  savedPct: number;
}

export interface ModelCascadeDerived {
  windowed: readonly ModelCascadeRequest[];
  tierStats: readonly ModelCascadeTierStat[];
  metrics: ModelCascadeMetrics;
  latest?: ModelCascadeRequest;
  settledTier?: ModelCascadeTierStat;
  settledIndex: number;
}

export interface ModelCascadeTierBox {
  leftX: number;
  topY: number;
  bottomY: number;
  iconCenterX: number;
  headerY: number;
}

export interface ModelCascadeWireCoords {
  width: number;
  height: number;
  leftOutX: number;
  leftOutY: number;
  tierBoxes: readonly ModelCascadeTierBox[];
}

export interface ModelCascadeWireSpec {
  key: string;
  slot: string;
  hopIndex?: number;
  d: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  tone: ModelCascadeTone;
  active: boolean;
  dashed?: boolean;
  gradId: string;
}

export interface ModelCascadeViewContext {
  surface: ModelCascadeSurface;
  labels: ModelCascadeLabels;
  reducedMotion: boolean;
}
const DEFAULT_WINDOW_SIZE = 120;

const TONE_ORDER: readonly ModelCascadeTone[] = ["blue", "purple", "pink"];

const bits = (pattern: string): readonly boolean[] => Array.from(pattern, (ch) => ch === "1");

const MODEL_FAST_CELLS = bits("101010101");
const MODEL_LARGE_CELLS = bits("110111011");
const PERSON_FULL_CELLS = bits("111111111");

const FALLBACK_WIRE_COORDS: ModelCascadeWireCoords = {
  width: 772,
  height: 454,
  leftOutX: 280,
  leftOutY: 194,
  tierBoxes: [
    { leftX: 328, topY: 0, bottomY: 112, iconCenterX: 356, headerY: 28 },
    { leftX: 328, topY: 134, bottomY: 246, iconCenterX: 356, headerY: 162 },
    { leftX: 328, topY: 268, bottomY: 380, iconCenterX: 356, headerY: 296 },
  ],
};

const getTierPixelCells = (kind: ModelCascadeTierKind, index: number): readonly boolean[] => {
  if (kind === "person") return PERSON_FULL_CELLS;
  return index === 0 ? MODEL_FAST_CELLS : MODEL_LARGE_CELLS;
};

const resolveTierTone = (tier: ModelCascadeTier, index: number): ModelCascadeTone =>
  tier.tone ?? TONE_ORDER[index % TONE_ORDER.length] ?? "blue";

const normalizeWindow = (windowSize?: number): number => {
  if (typeof windowSize !== "number" || !Number.isFinite(windowSize)) return DEFAULT_WINDOW_SIZE;
  return Math.max(10, Math.min(400, Math.floor(windowSize)));
};

const formatLatency = (ms: number): string => {
  if (!Number.isFinite(ms) || ms < 0) return "0 ms";
  if (ms < 10) return `${Number(ms.toFixed(1))} ms`;
  if (ms < 1000) return `${Math.round(ms)} ms`;
  if (ms < 60_000) return `${(ms / 1000).toFixed(1)} s`;
  const mins = ms / 60_000;
  return mins >= 10 || Math.abs(mins - Math.round(mins)) < 0.05
    ? `${Math.round(mins)} min`
    : `${mins.toFixed(1)} min`;
};

const formatCurrency = (usd: number): string => {
  if (!Number.isFinite(usd) || usd < 0) return "$0.00";
  if (usd >= 100) return `$${Math.round(usd).toLocaleString("en-US")}`;
  return `$${usd.toFixed(2)}`;
};

const computeSquareOpacity = (index: number, count: number): number => {
  if (count <= 1) return 1;
  const ratio = index / (count - 1);
  return Math.round((0.32 + ratio * 0.68) * 100) / 100;
};

const pickDefaultBaseline = (tiers: readonly ModelCascadeTier[]): ModelCascadeBaselineSpec => {
  for (let i = tiers.length - 1; i >= 0; i -= 1) {
    const tier = tiers[i];
    if (tier && tier.kind !== "person") {
      return { costPer1k: tier.costPer1k, latencyMs: tier.latencyMs };
    }
  }
  const fallback = tiers[tiers.length - 1];
  return fallback
    ? { costPer1k: fallback.costPer1k, latencyMs: fallback.latencyMs }
    : { costPer1k: 0, latencyMs: 0 };
};

const resolveBaseline = (
  tiers: readonly ModelCascadeTier[],
  baseline?: ModelCascadeBaseline,
): ModelCascadeBaselineSpec => {
  if (baseline && typeof baseline === "object") {
    return {
      costPer1k: Number.isFinite(baseline.costPer1k) ? Math.max(0, baseline.costPer1k) : 0,
      latencyMs: Number.isFinite(baseline.latencyMs) ? Math.max(0, baseline.latencyMs) : 0,
    };
  }
  if (typeof baseline === "string") {
    const matched = tiers.find((item) => item.id === baseline);
    if (matched) return { costPer1k: matched.costPer1k, latencyMs: matched.latencyMs };
  }
  return pickDefaultBaseline(tiers);
};

const buildCumulativeArrays = (tiers: readonly ModelCascadeTier[]) => {
  const hasModelTier = tiers.some((tier) => tier.kind !== "person");
  const cumModelCost: number[] = [];
  const cumLatency: number[] = [];
  let costAcc = 0;
  let latAcc = 0;
  for (const tier of tiers) {
    // 人工复核按单次计费，模型级联与全量基线均不把人工费用混入模型千次调用单价
    if (!hasModelTier || tier.kind !== "person") costAcc += tier.costPer1k;
    latAcc += Math.max(0, tier.latencyMs);
    cumModelCost.push(costAcc);
    cumLatency.push(latAcc);
  }
  return { cumModelCost, cumLatency };
};

const latencyAtRank = (
  counts: readonly number[],
  cumLatency: readonly number[],
  rank: number,
): number => {
  let seen = 0;
  for (let i = 0; i < counts.length; i += 1) {
    seen += counts[i] ?? 0;
    if (rank < seen) return cumLatency[i] ?? 0;
  }
  return cumLatency[cumLatency.length - 1] ?? 0;
};

const computeMedianFromCounts = (
  counts: readonly number[],
  cumLatency: readonly number[],
  total: number,
): number => {
  const mid = Math.floor(total / 2);
  if (total % 2 === 1) return latencyAtRank(counts, cumLatency, mid);
  return (latencyAtRank(counts, cumLatency, mid - 1) + latencyAtRank(counts, cumLatency, mid)) / 2;
};

const emptyMetrics = (base: ModelCascadeBaselineSpec): ModelCascadeMetrics => ({
  total: 0,
  costPer1k: 0,
  baselineCostPer1k: base.costPer1k,
  medianLatencyMs: 0,
  baselineLatencyMs: base.latencyMs,
  savedPct: 0,
});

const computeCascadeMetrics = (
  tiers: readonly ModelCascadeTier[],
  windowed: readonly ModelCascadeRequest[],
  baseline?: ModelCascadeBaseline,
): ModelCascadeMetrics => {
  const baselineSpec = resolveBaseline(tiers, baseline);
  const total = windowed.length;
  if (total === 0 || tiers.length === 0) return emptyMetrics(baselineSpec);
  const indexMap = new Map<string, number>(tiers.map((tier, idx) => [tier.id, idx]));
  const { cumModelCost, cumLatency } = buildCumulativeArrays(tiers);
  const counts = Array.from<number>({ length: tiers.length }).fill(0);
  let costSum = 0;
  for (const req of windowed) {
    const idx = indexMap.get(req.tierId) ?? 0;
    costSum += cumModelCost[idx] ?? 0;
    counts[idx] = (counts[idx] ?? 0) + 1;
  }
  const costPer1k = costSum / total;
  const savedPct =
    baselineSpec.costPer1k > 0
      ? Math.max(
          0,
          Math.round(((baselineSpec.costPer1k - costPer1k) / baselineSpec.costPer1k) * 100),
        )
      : 0;
  return {
    total,
    costPer1k,
    baselineCostPer1k: baselineSpec.costPer1k,
    medianLatencyMs: computeMedianFromCounts(counts, cumLatency, total),
    baselineLatencyMs: baselineSpec.latencyMs,
    savedPct,
  };
};

const buildTierStats = (
  tiers: readonly ModelCascadeTier[],
  windowed: readonly ModelCascadeRequest[],
  settledIndex: number,
  latestId?: string,
): readonly ModelCascadeTierStat[] => {
  const total = windowed.length;
  const grouped = new Map<string, ModelCascadeRequest[]>();
  for (const tier of tiers) grouped.set(tier.id, []);
  for (const req of windowed) {
    const bucket = grouped.get(req.tierId) ?? grouped.get(tiers[0]?.id ?? "");
    if (bucket) bucket.push(req);
  }
  return tiers.map((tier, index) => {
    const list = grouped.get(tier.id) ?? [];
    const count = list.length;
    const squares: ModelCascadeSquare[] = list.map((req, idx) => ({
      id: req.id,
      opacity: computeSquareOpacity(idx, count),
      isLatest: req.id === latestId,
    }));
    return {
      tier,
      index,
      kind: tier.kind ?? "model",
      tone: resolveTierTone(tier, index),
      count,
      sharePct: total > 0 ? Math.round((count / total) * 100) : 0,
      squares,
      active: index === settledIndex,
      traversed: index <= settledIndex,
    };
  });
};

const findSettledIndex = (
  tiers: readonly ModelCascadeTier[],
  latest?: ModelCascadeRequest,
): number => {
  if (!latest) return 0;
  const idx = tiers.findIndex((tier) => tier.id === latest.tierId);
  return idx >= 0 ? idx : 0;
};

const deriveModelCascade = (
  data: ModelCascadeData | undefined,
  baseline: ModelCascadeBaseline | undefined,
  windowSize: number,
): ModelCascadeDerived => {
  const tiers = data?.tiers ?? [];
  const all = data?.requests ?? [];
  const windowed = all.length > windowSize ? all.slice(-windowSize) : all;
  const latest = data?.latest ?? windowed[windowed.length - 1];
  const settledIndex = findSettledIndex(tiers, latest);
  const tierStats = buildTierStats(tiers, windowed, settledIndex, latest?.id);
  const metrics = computeCascadeMetrics(tiers, windowed, baseline);
  return {
    windowed,
    tierStats,
    metrics,
    latest,
    settledTier: tierStats[settledIndex],
    settledIndex,
  };
};

const isCascadeDataEmpty = (data: ModelCascadeData | undefined): boolean =>
  !data || data.tiers.length === 0 || data.requests.length === 0;
interface CascadeWireAnchorRefs {
  stageRef: RefObject<HTMLElement | null>;
  leftRef: RefObject<HTMLElement | null>;
  tierElsRef: RefObject<(HTMLElement | null)[]>;
}

const readTierBoxes = (
  stageRect: DOMRect,
  tierEls: readonly (HTMLElement | null)[],
  tierCount: number,
): ModelCascadeTierBox[] | null => {
  const boxes: ModelCascadeTierBox[] = [];
  for (let i = 0; i < tierCount; i += 1) {
    const el = tierEls[i];
    if (!el) return null;
    const r = el.getBoundingClientRect();
    boxes.push({
      leftX: Math.round(r.left - stageRect.left),
      topY: Math.round(r.top - stageRect.top),
      bottomY: Math.round(r.bottom - stageRect.top),
      iconCenterX: Math.round(r.left - stageRect.left + 28),
      headerY: Math.round(r.top - stageRect.top + 28),
    });
  }
  return boxes;
};

const readCoords = (
  { stageRef, leftRef, tierElsRef }: CascadeWireAnchorRefs,
  tierCount: number,
): ModelCascadeWireCoords | null => {
  const stage = stageRef.current;
  const left = leftRef.current;
  if (!stage || !left || tierCount === 0) return null;
  const s = stage.getBoundingClientRect();
  if (s.width <= 0 || s.height <= 0) return null;
  const tierBoxes = readTierBoxes(s, tierElsRef.current, tierCount);
  if (!tierBoxes) return null;
  const l = left.getBoundingClientRect();
  return {
    width: Math.round(s.width),
    height: Math.round(s.height),
    leftOutX: Math.round(l.right - s.left),
    leftOutY: Math.round(l.top - s.top + l.height / 2),
    tierBoxes,
  };
};

const sameCoords = (a: ModelCascadeWireCoords, b: ModelCascadeWireCoords): boolean =>
  a.width === b.width &&
  a.height === b.height &&
  a.leftOutX === b.leftOutX &&
  a.leftOutY === b.leftOutY &&
  a.tierBoxes.length === b.tierBoxes.length &&
  a.tierBoxes.every(
    (box, i) =>
      box.leftX === b.tierBoxes[i]?.leftX &&
      box.topY === b.tierBoxes[i]?.topY &&
      box.bottomY === b.tierBoxes[i]?.bottomY,
  );

function useCascadeWireCoords(
  { stageRef, leftRef, tierElsRef }: CascadeWireAnchorRefs,
  tierCount: number,
): ModelCascadeWireCoords {
  const [coords, setCoords] = useState<ModelCascadeWireCoords>(FALLBACK_WIRE_COORDS);

  useEffect(() => {
    const refs = { stageRef, leftRef, tierElsRef };
    const update = () => {
      const next = readCoords(refs, tierCount);
      if (next) setCoords((prev) => (sameCoords(prev, next) ? prev : next));
    };
    const rafId = window.requestAnimationFrame(update);
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : undefined;
    for (const el of [stageRef.current, leftRef.current, ...tierElsRef.current]) {
      if (el) observer?.observe(el);
    }
    window.addEventListener("resize", update);
    return () => {
      window.cancelAnimationFrame(rafId);
      observer?.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [stageRef, leftRef, tierElsRef, tierCount]);

  return coords;
}

const buildEntryPath = (x1: number, y1: number, x2: number, y2: number): string => {
  const dy = y2 - y1;
  if (Math.abs(dy) < 2) return `M ${x1} ${y1} H ${x2}`;
  const midX = Math.round((x1 + x2) / 2);
  const dirY = dy > 0 ? 1 : -1;
  const r = Math.min(10, Math.abs(x2 - x1) / 3, Math.abs(dy) / 2);
  return `M ${x1} ${y1} H ${midX - r} Q ${midX} ${y1} ${midX} ${y1 + dirY * r} V ${y2 - dirY * r} Q ${midX} ${y2} ${midX + r} ${y2} H ${x2}`;
};

interface WirePortProps {
  cx: number;
  cy: number;
  tone: ModelCascadeTone;
  active: boolean;
}

function WirePort({ cx, cy, tone, active }: WirePortProps) {
  return (
    <circle
      data-slot="mcas-port"
      data-tone={tone}
      data-active={active ? "true" : "false"}
      cx={cx}
      cy={cy}
      r={3.5}
      fill="var(--ui-card)"
      stroke={MCAS_COLORS[tone]}
      strokeOpacity={active ? 1 : 0.45}
      strokeWidth={1.5}
    />
  );
}

function PulseDefs({ spec, stroke }: { spec: ModelCascadeWireSpec; stroke: string }) {
  return (
    <defs>
      <linearGradient
        id={spec.gradId}
        gradientUnits="userSpaceOnUse"
        x1={spec.x1}
        y1={spec.y1}
        x2={spec.x2}
        y2={spec.y2}
      >
        <stop offset="0%" stopColor={stroke} stopOpacity={0.32} />
        <stop offset="50%" stopColor={stroke} stopOpacity={1} />
        <stop offset="100%" stopColor={stroke} stopOpacity={0.45} />
      </linearGradient>
    </defs>
  );
}

function WireSegment({
  spec,
  reducedMotion,
}: {
  spec: ModelCascadeWireSpec;
  reducedMotion: boolean;
}) {
  const stroke = MCAS_COLORS[spec.tone];
  const pulseLen = spec.dashed ? 0.45 : 0.24;
  return (
    <g
      data-slot={spec.slot}
      data-hop-index={spec.hopIndex}
      data-tone={spec.tone}
      data-active={spec.active ? "true" : "false"}
    >
      <PulseDefs spec={spec} stroke={stroke} />
      <path
        d={spec.d}
        fill="none"
        stroke={stroke}
        strokeWidth={spec.active ? 1.65 : 1.35}
        strokeLinecap="round"
        strokeDasharray={spec.dashed ? "4 4" : undefined}
        opacity={spec.active ? 0.85 : 0.42}
      />
      {spec.active && !reducedMotion ? (
        <motion.path
          data-slot="mcas-pulse"
          d={spec.d}
          fill="none"
          stroke={`url(#${spec.gradId})`}
          strokeWidth={2.25}
          strokeLinecap="round"
          initial={{ pathLength: pulseLen, pathOffset: 0, opacity: 0.9 }}
          animate={{ pathOffset: [0, 1 - pulseLen], opacity: [0.3, 1, 0.25] }}
          transition={{ duration: spec.dashed ? 1.1 : 1.5, ease: "linear", repeat: Infinity }}
        />
      ) : null}
      <WirePort cx={spec.x1} cy={spec.y1} tone={spec.tone} active={spec.active} />
      <WirePort cx={spec.x2} cy={spec.y2} tone={spec.tone} active={spec.active} />
    </g>
  );
}

const buildEntrySpec = (
  c: ModelCascadeWireCoords,
  t0: ModelCascadeTierBox,
  uid: string,
): ModelCascadeWireSpec => ({
  key: "entry",
  slot: "mcas-wire-entry",
  d: buildEntryPath(c.leftOutX, c.leftOutY, t0.leftX, t0.headerY),
  x1: c.leftOutX,
  y1: c.leftOutY,
  x2: t0.leftX,
  y2: t0.headerY,
  tone: "blue",
  active: true,
  gradId: `${uid}-entry-grad`,
});

const buildWireSpecs = (
  coords: ModelCascadeWireCoords,
  tierStats: readonly ModelCascadeTierStat[],
  settledIndex: number,
  uid: string,
): readonly ModelCascadeWireSpec[] => {
  const tier0 = coords.tierBoxes[0];
  if (!tier0) return [];
  const specs: ModelCascadeWireSpec[] = [buildEntrySpec(coords, tier0, uid)];
  for (let i = 0; i < tierStats.length - 1; i += 1) {
    const fromBox = coords.tierBoxes[i];
    const toBox = coords.tierBoxes[i + 1];
    const target = tierStats[i + 1];
    if (!fromBox || !toBox || !target) continue;
    specs.push({
      key: target.tier.id,
      slot: "mcas-wire-hop",
      hopIndex: i,
      d: `M ${fromBox.iconCenterX} ${fromBox.bottomY} V ${toBox.topY}`,
      x1: fromBox.iconCenterX,
      y1: fromBox.bottomY,
      x2: fromBox.iconCenterX,
      y2: toBox.topY,
      tone: target.tone,
      active: settledIndex >= i + 1,
      dashed: true,
      gradId: `${uid}-hop-${i}-grad`,
    });
  }
  return specs;
};

interface ModelCascadeWiresProps {
  coords: ModelCascadeWireCoords;
  tierStats: readonly ModelCascadeTierStat[];
  settledIndex: number;
  reducedMotion: boolean;
}

function ModelCascadeWires({
  coords,
  tierStats,
  settledIndex,
  reducedMotion,
}: ModelCascadeWiresProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const specs = buildWireSpecs(coords, tierStats, settledIndex, uid);
  if (specs.length === 0) return null;

  return (
    <svg
      aria-hidden="true"
      data-slot="mcas-wires"
      viewBox={`0 0 ${coords.width} ${coords.height}`}
      className="pointer-events-none absolute inset-0 z-0 h-full w-full overflow-visible @max-[640px]/mcas:hidden"
    >
      {specs.map((spec) => (
        <WireSegment key={spec.key} spec={spec} reducedMotion={reducedMotion} />
      ))}
    </svg>
  );
}
function CascadePixelMark({ cells, fillClass }: { cells: readonly boolean[]; fillClass: string }) {
  return (
    <span aria-hidden="true" className="grid size-3.5 shrink-0 grid-cols-3 gap-[1.5px]">
      {cells.map((on, idx) => (
        <span key={idx} className={cn("rounded-[0.5px]", on ? fillClass : "bg-transparent")} />
      ))}
    </span>
  );
}

function SourceGlyph({ kind }: { kind?: ModelCascadeSourceIcon }) {
  const cls = "size-3.5";
  if (kind === "mail") return <Mail aria-hidden="true" className={cls} />;
  if (kind === "inbox") return <Inbox aria-hidden="true" className={cls} />;
  if (kind === "webhook") return <Webhook aria-hidden="true" className={cls} />;
  if (kind === "file") return <FileText aria-hidden="true" className={cls} />;
  return <Folder aria-hidden="true" className={cls} />;
}

const pickText = (value: string | undefined, fallback: string): string => value ?? fallback;

const resolveIncomingFields = (
  request: ModelCascadeRequest | undefined,
  labels: ModelCascadeLabels,
) => ({
  sourceName: pickText(request?.sourceName, labels.defaultSourceName),
  arrived: pickText(request?.arrivedLabel, labels.defaultArrived),
  title: pickText(request?.title, labels.emptyRequestTitle),
  body: pickText(request?.body, labels.emptyRequestBody),
  output: pickText(request?.output, labels.pendingOutput),
});

function IncomingSettledBar({
  output,
  settledTier,
}: {
  output: string;
  settledTier?: ModelCascadeTierStat;
}) {
  const tone = settledTier?.tone ?? "blue";
  const cells = getTierPixelCells(settledTier?.kind ?? "model", settledTier?.index ?? 0);
  return (
    <div data-slot="mcas-settled-bar" className={MCAS_CLS.settledBar}>
      <CascadePixelMark cells={cells} fillClass={MCAS_TONE_FILL[tone]} />
      <code className="min-w-0 flex-1 truncate font-mono text-[11px] leading-4 text-foreground">
        {output}
      </code>
      {settledTier ? (
        <span
          data-slot="mcas-settled-pill"
          data-tier-id={settledTier.tier.id}
          data-tone={tone}
          className={MCAS_TONE_PILL[tone]}
        >
          {settledTier.tier.name}
        </span>
      ) : null}
    </div>
  );
}

interface CascadeIncomingCardProps {
  cardRef: RefObject<HTMLElement | null>;
  request?: ModelCascadeRequest;
  settledTier?: ModelCascadeTierStat;
  ctx: ModelCascadeViewContext;
}

function CascadeIncomingCard({ cardRef, request, settledTier, ctx }: CascadeIncomingCardProps) {
  const fields = resolveIncomingFields(request, ctx.labels);

  return (
    <article
      ref={cardRef}
      data-slot="mcas-incoming-card"
      className={cn(MCAS_CLS.incomingSlot, mcasCardClass(ctx.surface), "p-3.5")}
    >
      <div className="flex items-center gap-2.5">
        <span className={MCAS_CLS.sourceIconBox}>
          <SourceGlyph kind={request?.sourceIcon} />
        </span>
        <div className="min-w-0">
          <div className="truncate text-[13px] leading-4 font-semibold text-foreground">
            {fields.sourceName}
          </div>
          <div className="mt-0.5 truncate text-[11px] leading-4 text-muted-foreground">
            {fields.arrived}
          </div>
        </div>
      </div>

      <div className={MCAS_CLS.eventBox}>
        <div className="truncate text-[13px] leading-5 font-semibold text-foreground">
          {fields.title}
        </div>
        <p className="mt-1 mb-0 line-clamp-3 text-xs leading-relaxed text-muted-foreground">
          {fields.body}
        </p>
      </div>

      <IncomingSettledBar output={fields.output} settledTier={settledTier} />
    </article>
  );
}

const formatTierCost = (stat: ModelCascadeTierStat, labels: ModelCascadeLabels): string =>
  stat.kind === "person"
    ? labels.costEachFormat(formatCurrency(stat.tier.costPer1k / 1000))
    : labels.costPer1kFormat(formatCurrency(stat.tier.costPer1k));

function TierMatrixStrip({
  stat,
  reducedMotion,
}: {
  stat: ModelCascadeTierStat;
  reducedMotion: boolean;
}) {
  const fillClass = MCAS_TONE_FILL[stat.tone];
  return (
    <div data-slot="mcas-tier-matrix" className={MCAS_CLS.matrixStrip}>
      {stat.squares.map((sq) =>
        sq.isLatest && !reducedMotion ? (
          <motion.span
            key={sq.id}
            data-slot="mcas-square"
            data-latest="true"
            initial={{ scale: 0.4, opacity: 0.25 }}
            animate={{ scale: 1, opacity: sq.opacity }}
            transition={{ duration: 0.24, ease: "easeOut" }}
            className={cn(MCAS_CLS.squareBase, fillClass)}
          />
        ) : (
          <span
            key={sq.id}
            data-slot="mcas-square"
            data-latest={sq.isLatest ? "true" : "false"}
            style={{ opacity: sq.opacity }}
            className={cn(MCAS_CLS.squareBase, fillClass)}
          />
        ),
      )}
    </div>
  );
}

interface CascadeTierCardProps {
  stat: ModelCascadeTierStat;
  ctx: ModelCascadeViewContext;
  setRef: (el: HTMLElement | null) => void;
}

function CascadeTierCard({ stat, ctx, setRef }: CascadeTierCardProps) {
  const { labels, surface, reducedMotion } = ctx;
  const cells = getTierPixelCells(stat.kind, stat.index);

  return (
    <article
      ref={setRef}
      data-slot="mcas-tier-card"
      data-tier-id={stat.tier.id}
      data-kind={stat.kind}
      data-tone={stat.tone}
      data-active={stat.active ? "true" : "false"}
      data-traversed={stat.traversed ? "true" : "false"}
      className={cn(MCAS_CLS.tierSlot, mcasCardClass(surface, stat.active, stat.tone), "p-3.5")}
    >
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <span className={MCAS_TONE_ICON_BOX[stat.tone]}>
            <CascadePixelMark cells={cells} fillClass={MCAS_TONE_FILL[stat.tone]} />
          </span>
          <div className="min-w-0">
            <div className="truncate text-[13px] leading-4 font-semibold text-foreground">
              {stat.tier.name}
            </div>
            <div className="mt-0.5 truncate text-[11px] leading-4 text-muted-foreground">
              {stat.tier.subtitle}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <span data-slot="mcas-tier-latency" className={MCAS_CLS.metaPill}>
            <Clock aria-hidden="true" className="size-3 shrink-0" />
            {formatLatency(stat.tier.latencyMs)}
          </span>
          <span data-slot="mcas-tier-cost" className={MCAS_CLS.metaPill}>
            <CircleDollarSign aria-hidden="true" className="size-3 shrink-0" />
            {formatTierCost(stat, labels)}
          </span>
          <output data-slot="mcas-tier-share" className={MCAS_CLS.shareOutput}>
            {stat.sharePct}%
          </output>
        </div>
      </div>

      <TierMatrixStrip stat={stat} reducedMotion={reducedMotion} />
    </article>
  );
}
function useCascadeViewContext<TSource>(
  props: ModelCascadeProps<TSource>,
): ModelCascadeViewContext {
  const reducedMotion = Boolean(useReducedMotion());
  const labels = useMemo<ModelCascadeLabels>(
    () => ({ ...DEFAULT_MODEL_CASCADE_LABELS, ...props.labels }),
    [props.labels],
  );
  const surface = props.surface ?? "clean";
  return useMemo(() => ({ surface, labels, reducedMotion }), [surface, labels, reducedMotion]);
}

function useCascadeStageRefs(tierCount: number) {
  const stageRef = useRef<HTMLElement>(null);
  const leftRef = useRef<HTMLElement>(null);
  const tierElsRef = useRef<(HTMLElement | null)[]>([]);
  const coords = useCascadeWireCoords({ stageRef, leftRef, tierElsRef }, tierCount);

  const setTierRef = useCallback(
    (index: number) => (el: HTMLElement | null) => {
      tierElsRef.current[index] = el;
    },
    [],
  );

  return { stageRef, leftRef, coords, setTierRef };
}

function CascadeSummaryRow({
  metrics,
  ctx,
}: {
  metrics: ModelCascadeMetrics;
  ctx: ModelCascadeViewContext;
}) {
  const { labels, surface } = ctx;
  const tileClass = mcasSummaryTileClass(surface);

  return (
    <dl data-slot="mcas-summary" className={MCAS_CLS.summarySlot}>
      <div className={tileClass}>
        <dt className={MCAS_CLS.metricTerm}>{labels.costPer1kMetric}</dt>
        <dd className={MCAS_CLS.metricValueRow}>
          <output data-slot="mcas-metric-cost" className={MCAS_CLS.metricMain}>
            {formatCurrency(metrics.costPer1k)}
          </output>
          <span data-slot="mcas-baseline-cost" className={MCAS_CLS.metricSub}>
            {labels.versusLabel(formatCurrency(metrics.baselineCostPer1k))}
          </span>
        </dd>
      </div>
      <div className={tileClass}>
        <dt className={MCAS_CLS.metricTerm}>{labels.medianTimeMetric}</dt>
        <dd className={MCAS_CLS.metricValueRow}>
          <output data-slot="mcas-metric-latency" className={MCAS_CLS.metricMain}>
            {formatLatency(metrics.medianLatencyMs)}
          </output>
          <span data-slot="mcas-baseline-latency" className={MCAS_CLS.metricSub}>
            {labels.versusLabel(formatLatency(metrics.baselineLatencyMs))}
          </span>
        </dd>
      </div>
      <div className={tileClass}>
        <dt className={MCAS_CLS.metricTerm}>{labels.savedMetric}</dt>
        <dd className={MCAS_CLS.metricValueRow}>
          <output data-slot="mcas-metric-saved" className={MCAS_CLS.metricSaved}>
            {metrics.savedPct}%
          </output>
        </dd>
      </div>
    </dl>
  );
}

function ModelCascadeStage({
  derived,
  ctx,
}: {
  derived: ModelCascadeDerived;
  ctx: ModelCascadeViewContext;
}) {
  const { stageRef, leftRef, coords, setTierRef } = useCascadeStageRefs(derived.tierStats.length);

  return (
    <section
      ref={stageRef}
      aria-label={ctx.labels.regionLabel}
      data-slot="mcas-stage"
      className={mcasStageGridClass}
    >
      <ModelCascadeWires
        coords={coords}
        tierStats={derived.tierStats}
        settledIndex={derived.settledIndex}
        reducedMotion={ctx.reducedMotion}
      />
      <CascadeIncomingCard
        cardRef={leftRef}
        request={derived.latest}
        settledTier={derived.settledTier}
        ctx={ctx}
      />
      {derived.tierStats.map((stat) => (
        <CascadeTierCard key={stat.tier.id} stat={stat} ctx={ctx} setRef={setTierRef(stat.index)} />
      ))}
      <CascadeSummaryRow metrics={derived.metrics} ctx={ctx} />
    </section>
  );
}

export function ModelCascade<TSource = ModelCascadeData>(props: ModelCascadeProps<TSource>) {
  const ctx = useCascadeViewContext(props);
  const windowSize = normalizeWindow(props.window);
  const adapted = useAdaptedData<ModelCascadeData, TSource>(props);
  const status = resolveDataStatus(props.status, isCascadeDataEmpty(adapted));
  const derived = useMemo(
    () => deriveModelCascade(adapted, props.baseline, windowSize),
    [adapted, props.baseline, windowSize],
  );
  const raw = props as ModelCascadeProps<unknown>;

  return (
    <div
      data-slot="model-cascade"
      data-surface={ctx.surface}
      data-status={status}
      data-settled-tier={derived.settledTier?.tier.id}
      aria-busy={status === "loading" || undefined}
      className={mcasRootClass(props.className)}
      {...omitModelCascadeProps(raw)}
    >
      <DataState
        status={status}
        labels={ctx.labels}
        skeletonRows={3}
        className={mcasStateWrapClass(ctx.surface)}
        {...pickDataStateProps(raw)}
      >
        {adapted ? <ModelCascadeStage derived={derived} ctx={ctx} /> : null}
      </DataState>
    </div>
  );
}
