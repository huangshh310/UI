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
import { Mail, MessageSquare, Ticket, Webhook, Zap } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const CGT_COLORS = {
  blue: "var(--ui-palette-blue)",
  pink: "var(--ui-palette-pink)",
  red: "var(--ui-palette-red)",
  wireIdle: "var(--ui-border-strong)",
} as const;

export const DEFAULT_CONFIDENCE_GATE_LABELS: ConfidenceGateLabels = {
  loading: "正在加载置信度门禁",
  empty: "暂无置信度决策数据",
  error: "置信度门禁加载失败",
  retry: "重试",
  regionLabel: "置信度门禁分流拓扑",
  defaultSourceName: "工单邮箱",
  defaultArrived: "刚刚到达",
  defaultModelName: "意图门禁",
  defaultModelSubtitle: "识别意图并按阈值分流",
  humanReviewLabel: "人工复核",
  autoExecuteLabel: "自动执行",
  autoTargetSubtitle: "自动退款、回复或分流",
  humanTargetSubtitle: "支持值守组",
  decisionsCount: (count) => `${count} 条决策`,
  automatedMetric: "自动放行",
  accuracyMetric: "准确率",
  caughtMetric: "拦截异常",
  caughtOf: (caught, total) => `${caught} / ${total}`,
  sliderLabel: "调节自动放行置信度阈值",
  sliderValueText: (thresholdText, autoPct) => `${thresholdText}：${autoPct}% 自动放行`,
  emptyDecisionTitle: "等待新决策到达",
  emptyDecisionBody: "新请求到达后将在此展示事件正文、预测意图与实时置信度得分。",
};

export const cgtRootClass = (className?: string) =>
  cn(
    "@container/cgt relative box-border w-full max-w-[780px] min-w-0 font-sans text-foreground antialiased [&_*]:box-border",
    className,
  );

export const cgtStageGridClass =
  "relative grid w-full grid-cols-[minmax(0,0.95fr)_minmax(0,1.3fr)_minmax(0,0.85fr)] items-center gap-x-9 @max-[760px]/cgt:grid-cols-1 @max-[760px]/cgt:gap-y-4";

export const cgtCardClass = (surface: ConfidenceGateSurface, active = false) =>
  cn(
    "relative z-1 min-w-0 rounded-2xl bg-card text-card-foreground transition-[box-shadow,border-color] duration-(--ui-duration-fast) motion-reduce:transition-none",
    surface === "classic"
      ? "border border-border shadow-xs"
      : "border-0 shadow-[0_0_0_0.5px_var(--ui-border),0_2px_10px_-4px_rgba(0,0,0,0.08)]",
    active &&
      (surface === "classic"
        ? "border-palette-blue/55 shadow-[0_0_0_1px_color-mix(in_srgb,var(--ui-palette-blue)_26%,transparent),0_4px_14px_-6px_color-mix(in_srgb,var(--ui-palette-blue)_30%,transparent)]"
        : "shadow-[0_0_0_1px_color-mix(in_srgb,var(--ui-palette-blue)_38%,transparent),0_4px_16px_-6px_color-mix(in_srgb,var(--ui-palette-blue)_24%,transparent)]"),
  );

export const cgtStateWrapClass = (surface: ConfidenceGateSurface) =>
  cn(
    "w-full rounded-2xl bg-card",
    surface === "classic"
      ? "border border-border shadow-xs"
      : "shadow-[0_0_0_0.5px_var(--ui-border)]",
  );

export const cgtScorePillClass = (route: ConfidenceGateRoute) =>
  cn(
    "inline-flex shrink-0 items-center rounded-md px-1.5 py-0.5 font-mono text-[11px] leading-4 font-semibold tabular-nums transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none",
    route === "auto"
      ? "bg-info-soft text-info"
      : "bg-[color-mix(in_srgb,var(--ui-palette-pink)_12%,transparent)] text-commit-release",
  );

export const cgtDotClass = (kind: ConfidenceGateDotKind) => {
  if (kind === "wrong") return "size-[7px] shrink-0 rounded-[1.5px] bg-palette-red";
  if (kind === "auto") return "size-[7px] shrink-0 rounded-[1.5px] bg-palette-blue/50";
  return "size-[7px] shrink-0 rounded-[1.5px] bg-palette-pink/45";
};

export const CGT_CLS = {
  iconBox:
    "inline-flex size-7 shrink-0 items-center justify-center rounded-lg border border-border/70 bg-secondary/75 text-foreground",
  eventBox: "mt-3 min-h-[96px] rounded-lg bg-secondary/55 p-3",
  predictionBar:
    "mt-2.5 flex h-9 items-center gap-2 rounded-lg border border-border/60 bg-secondary/45 px-2.5",
  plotShell: "mt-3 rounded-lg bg-secondary/55 p-3",
  plotArea: "relative h-[112px] w-full select-none",
  bucketGrid: "grid h-full w-full grid-cols-10 items-end gap-1 pt-6",
  bucketCol: "grid h-full grid-cols-2 content-end justify-items-center gap-[2px] overflow-hidden",
  rangeInput: "peer absolute inset-0 z-10 m-0 h-full w-full cursor-ew-resize opacity-0",
  thresholdFlag:
    "pointer-events-none absolute top-0 -translate-x-1/2 rounded-md bg-signal px-1.5 py-0.5 font-mono text-[11px] leading-4 font-semibold text-signal-foreground tabular-nums shadow-xs peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2",
  thresholdLine:
    "pointer-events-none absolute top-5 bottom-0 w-[1.5px] -translate-x-1/2 bg-palette-blue",
  axisRow:
    "mt-1.5 flex items-center justify-between font-mono text-[10px] leading-3 text-muted-foreground tabular-nums",
  metricsList: "mt-2.5 grid grid-cols-3 gap-2",
  metricTile: "rounded-lg border border-border/60 bg-secondary/35 px-2.5 py-2",
  metricTerm: "text-[11px] leading-4 text-muted-foreground",
  metricValue: "mt-0.5 font-mono text-sm leading-5 font-semibold text-foreground tabular-nums",
  countPill:
    "inline-flex min-w-7 shrink-0 items-center justify-center rounded-md bg-secondary px-1.5 py-0.5 font-mono text-xs leading-4 font-medium text-foreground tabular-nums",
  countBadge:
    "inline-flex shrink-0 items-center rounded-md bg-secondary/80 px-2 py-0.5 text-[11px] leading-4 font-medium text-muted-foreground tabular-nums",
  autoIconWrap:
    "inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-info-soft text-info",
  humanIconWrap:
    "inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--ui-palette-pink)_12%,transparent)]",
} as const;

const OWNED_KEYS = new Set(
  "data,adapter,status,error,onRetry,loadingState,emptyState,errorState,surface,threshold,defaultThreshold,onThresholdChange,min,window,labels,className".split(
    ",",
  ),
);

export const pickDataStateProps = (props: ConfidenceGateProps<unknown>) => ({
  error: props.error,
  onRetry: props.onRetry,
  loadingState: props.loadingState,
  emptyState: props.emptyState,
  errorState: props.errorState,
});

export const omitConfidenceGateProps = (
  props: ConfidenceGateProps<unknown>,
): Omit<ComponentProps<"div">, "children"> => {
  const attrs: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(props)) {
    if (!OWNED_KEYS.has(key)) attrs[key] = value;
  }
  return attrs as Omit<ComponentProps<"div">, "children">;
};
export type ConfidenceGateSurface = "clean" | "classic";
export type ConfidenceGateSourceIcon = "mail" | "chat" | "ticket" | "webhook";
export type ConfidenceGateRoute = "auto" | "human";
export type ConfidenceGateDotKind = "auto" | "human" | "wrong";

export interface ConfidenceGateDecision {
  id: string;
  score: number;
  prediction: string;
  correct?: boolean;
  sourceName?: string;
  sourceIcon?: ConfidenceGateSourceIcon;
  arrivedLabel?: string;
  title?: string;
  body?: string;
}

export interface ConfidenceGateModelInfo {
  name: string;
  subtitle: string;
  seed?: string;
}

export interface ConfidenceGateTarget {
  title: string;
  subtitle: string;
}

export interface ConfidenceGateData {
  model?: ConfidenceGateModelInfo;
  decisions: readonly ConfidenceGateDecision[];
  latest?: ConfidenceGateDecision;
  autoTarget?: ConfidenceGateTarget;
  humanTarget?: ConfidenceGateTarget;
}

export interface ConfidenceGateLabels extends DataStateLabels {
  regionLabel: string;
  defaultSourceName: string;
  defaultArrived: string;
  defaultModelName: string;
  defaultModelSubtitle: string;
  humanReviewLabel: string;
  autoExecuteLabel: string;
  autoTargetSubtitle: string;
  humanTargetSubtitle: string;
  decisionsCount: (count: number) => string;
  automatedMetric: string;
  accuracyMetric: string;
  caughtMetric: string;
  caughtOf: (caught: number, total: number) => string;
  sliderLabel: string;
  sliderValueText: (thresholdText: string, autoPct: number) => string;
  emptyDecisionTitle: string;
  emptyDecisionBody: string;
}

export interface ConfidenceGateBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  surface?: ConfidenceGateSurface;
  threshold?: number;
  defaultThreshold?: number;
  onThresholdChange?: (threshold: number) => void;
  min?: number;
  window?: number;
  labels?: Partial<ConfidenceGateLabels>;
}

export type ConfidenceGateProps<TSource = ConfidenceGateData> = ConfidenceGateBaseProps &
  DataSourceProps<ConfidenceGateData, TSource>;

export interface ConfidenceGateDot {
  id: string;
  score: number;
  kind: ConfidenceGateDotKind;
}

export interface ConfidenceGateBucket {
  index: number;
  minScore: number;
  maxScore: number;
  dots: readonly ConfidenceGateDot[];
}

export interface ConfidenceGateMetrics {
  total: number;
  autoCount: number;
  humanCount: number;
  autoPct: number;
  accuracyPct: number;
  caughtWrong: number;
  totalWrong: number;
}

export interface ConfidenceGateDerived {
  windowed: readonly ConfidenceGateDecision[];
  buckets: readonly ConfidenceGateBucket[];
  metrics: ConfidenceGateMetrics;
  latest?: ConfidenceGateDecision;
  latestRoute: ConfidenceGateRoute;
  thresholdPct: number;
  thresholdText: string;
  midTickText: string;
  minTickText: string;
}

export interface ConfidenceGateWireCoords {
  width: number;
  height: number;
  leftOutX: number;
  leftOutY: number;
  midInX: number;
  midInY: number;
  midOutX: number;
  midOutTopY: number;
  midOutBottomY: number;
  autoInX: number;
  autoInY: number;
  humanInX: number;
  humanInY: number;
}

export interface ConfidenceGateViewContext {
  surface: ConfidenceGateSurface;
  labels: ConfidenceGateLabels;
  reducedMotion: boolean;
}
const BUCKET_COUNT = 10;
const DEFAULT_MIN_SCORE = 0.5;
const DEFAULT_THRESHOLD = 0.85;
const DEFAULT_WINDOW_SIZE = 80;
const MAX_DOTS_PER_BUCKET = 20;

const MODEL_PIXEL_CELLS: readonly boolean[] = [
  true,
  false,
  true,
  false,
  true,
  false,
  true,
  false,
  true,
];

const HUMAN_PIXEL_CELLS: readonly boolean[] = [
  false,
  true,
  false,
  true,
  true,
  true,
  true,
  false,
  true,
];

const FALLBACK_WIRE_COORDS: ConfidenceGateWireCoords = {
  width: 780,
  height: 312,
  leftOutX: 222,
  leftOutY: 156,
  midInX: 258,
  midInY: 156,
  midOutX: 562,
  midOutTopY: 149,
  midOutBottomY: 163,
  autoInX: 598,
  autoInY: 118,
  humanInX: 598,
  humanInY: 194,
};

const normalizeMin = (min?: number): number => {
  if (typeof min !== "number" || !Number.isFinite(min)) return DEFAULT_MIN_SCORE;
  return Math.max(0, Math.min(0.9, Math.round(min * 100) / 100));
};

const clampThreshold = (value: number, min: number): number => {
  if (!Number.isFinite(value)) return DEFAULT_THRESHOLD;
  const clamped = Math.max(min, Math.min(1, value));
  return Math.round(clamped * 100) / 100;
};

const normalizeWindow = (windowSize?: number): number => {
  if (typeof windowSize !== "number" || !Number.isFinite(windowSize)) return DEFAULT_WINDOW_SIZE;
  return Math.max(10, Math.min(400, Math.floor(windowSize)));
};

const resolveDotKind = (
  decision: ConfidenceGateDecision,
  threshold: number,
): ConfidenceGateDotKind => {
  if (decision.correct === false) return "wrong";
  return decision.score >= threshold ? "auto" : "human";
};

const bucketIndexForScore = (score: number, min: number): number => {
  const span = Math.max(0.01, 1 - min);
  const ratio = (score - min) / span;
  return Math.min(BUCKET_COUNT - 1, Math.max(0, Math.floor(ratio * BUCKET_COUNT)));
};

const buildConfidenceBuckets = (
  decisions: readonly ConfidenceGateDecision[],
  min: number,
  threshold: number,
): readonly ConfidenceGateBucket[] => {
  const step = (1 - min) / BUCKET_COUNT;
  const grouped: ConfidenceGateDot[][] = Array.from({ length: BUCKET_COUNT }, () => []);
  for (const decision of decisions) {
    const idx = bucketIndexForScore(decision.score, min);
    const bucket = grouped[idx];
    if (bucket && bucket.length < MAX_DOTS_PER_BUCKET) {
      bucket.push({
        id: decision.id,
        score: decision.score,
        kind: resolveDotKind(decision, threshold),
      });
    }
  }
  return grouped.map((dots, index) => ({
    index,
    minScore: Math.round((min + index * step) * 100) / 100,
    maxScore: Math.round((min + (index + 1) * step) * 100) / 100,
    dots,
  }));
};

const computeConfidenceMetrics = (
  decisions: readonly ConfidenceGateDecision[],
  threshold: number,
): ConfidenceGateMetrics => {
  let autoCount = 0;
  let autoCorrect = 0;
  let totalWrong = 0;
  let caughtWrong = 0;
  for (const item of decisions) {
    const isAuto = item.score >= threshold;
    const isWrong = item.correct === false;
    if (isWrong) totalWrong += 1;
    if (isAuto) {
      autoCount += 1;
      if (!isWrong) autoCorrect += 1;
    } else if (isWrong) {
      caughtWrong += 1;
    }
  }
  const total = decisions.length;
  const humanCount = total - autoCount;
  const autoPct = total > 0 ? Math.round((autoCount / total) * 100) : 0;
  const accuracyPct = autoCount > 0 ? Math.round((autoCorrect / autoCount) * 100) : 100;
  return { total, autoCount, humanCount, autoPct, accuracyPct, caughtWrong, totalWrong };
};

const deriveConfidenceGate = (
  data: ConfidenceGateData | undefined,
  threshold: number,
  min: number,
  windowSize: number,
): ConfidenceGateDerived => {
  const all = data?.decisions ?? [];
  const windowed = all.length > windowSize ? all.slice(-windowSize) : all;
  const latest = data?.latest ?? windowed[windowed.length - 1];
  const latestRoute = !latest || latest.score >= threshold ? "auto" : "human";
  const span = Math.max(0.01, 1 - min);
  const thresholdPct = Math.max(0, Math.min(100, ((threshold - min) / span) * 100));
  return {
    windowed,
    buckets: buildConfidenceBuckets(windowed, min, threshold),
    metrics: computeConfidenceMetrics(windowed, threshold),
    latest,
    latestRoute,
    thresholdPct,
    thresholdText: threshold.toFixed(2),
    minTickText: min.toFixed(2),
    midTickText: ((min + 1) / 2).toFixed(2),
  };
};

const isGateDataEmpty = (data: ConfidenceGateData | undefined): boolean =>
  !data || data.decisions.length === 0;

const stepThresholdByKey = (key: string, current: number, min: number): number | undefined => {
  if (key === "PageUp") return clampThreshold(current + 0.05, min);
  if (key === "PageDown") return clampThreshold(current - 0.05, min);
  if (key === "Home") return min;
  if (key === "End") return 1;
  return undefined;
};
interface WireAnchorRefs {
  stageRef: RefObject<HTMLElement | null>;
  leftRef: RefObject<HTMLElement | null>;
  midRef: RefObject<HTMLElement | null>;
  autoRef: RefObject<HTMLElement | null>;
  humanRef: RefObject<HTMLElement | null>;
}

const readCoords = ({
  stageRef,
  leftRef,
  midRef,
  autoRef,
  humanRef,
}: WireAnchorRefs): ConfidenceGateWireCoords | null => {
  const stage = stageRef.current;
  const left = leftRef.current;
  const mid = midRef.current;
  const auto = autoRef.current;
  const human = humanRef.current;
  if (!stage || !left || !mid || !auto || !human) return null;
  const s = stage.getBoundingClientRect();
  if (s.width <= 0 || s.height <= 0) return null;
  const l = left.getBoundingClientRect();
  const m = mid.getBoundingClientRect();
  const a = auto.getBoundingClientRect();
  const h = human.getBoundingClientRect();
  const midY = m.top - s.top + m.height / 2;
  return {
    width: Math.round(s.width),
    height: Math.round(s.height),
    leftOutX: Math.round(l.right - s.left),
    leftOutY: Math.round(l.top - s.top + l.height / 2),
    midInX: Math.round(m.left - s.left),
    midInY: Math.round(midY),
    midOutX: Math.round(m.right - s.left),
    midOutTopY: Math.round(midY - 6),
    midOutBottomY: Math.round(midY + 6),
    autoInX: Math.round(a.left - s.left),
    autoInY: Math.round(a.top - s.top + a.height / 2),
    humanInX: Math.round(h.left - s.left),
    humanInY: Math.round(h.top - s.top + h.height / 2),
  };
};

const sameCoords = (a: ConfidenceGateWireCoords, b: ConfidenceGateWireCoords): boolean =>
  a.width === b.width &&
  a.height === b.height &&
  a.leftOutX === b.leftOutX &&
  a.midInX === b.midInX &&
  a.midOutX === b.midOutX &&
  a.autoInX === b.autoInX &&
  a.autoInY === b.autoInY &&
  a.humanInY === b.humanInY;

function useGateWireCoords({
  stageRef,
  leftRef,
  midRef,
  autoRef,
  humanRef,
}: WireAnchorRefs): ConfidenceGateWireCoords {
  const [coords, setCoords] = useState<ConfidenceGateWireCoords>(FALLBACK_WIRE_COORDS);

  useEffect(() => {
    const refs = { stageRef, leftRef, midRef, autoRef, humanRef };
    const update = () => {
      const next = readCoords(refs);
      if (next) setCoords((prev) => (sameCoords(prev, next) ? prev : next));
    };
    const rafId = window.requestAnimationFrame(update);
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : undefined;
    for (const el of [
      stageRef.current,
      leftRef.current,
      midRef.current,
      autoRef.current,
      humanRef.current,
    ]) {
      if (el) observer?.observe(el);
    }
    window.addEventListener("resize", update);
    return () => {
      window.cancelAnimationFrame(rafId);
      observer?.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [stageRef, leftRef, midRef, autoRef, humanRef]);

  return coords;
}

const buildElbowPath = (x1: number, y1: number, x2: number, y2: number): string => {
  const dy = y2 - y1;
  if (Math.abs(dy) < 2) return `M ${x1} ${y1} H ${x2}`;
  const midX = (x1 + x2) / 2;
  const dirY = dy > 0 ? 1 : -1;
  const r = Math.min(8, Math.abs(x2 - x1) / 4, Math.abs(dy) / 2);
  return `M ${x1} ${y1} H ${midX - r} Q ${midX} ${y1} ${midX} ${y1 + dirY * r} V ${y2 - dirY * r} Q ${midX} ${y2} ${midX + r} ${y2} H ${x2}`;
};

interface GateWireLineProps {
  slot: string;
  d: string;
  active: boolean;
  dashed?: boolean;
  gradId: string;
  reducedMotion: boolean;
}

function GateWireLine({ slot, d, active, dashed, gradId, reducedMotion }: GateWireLineProps) {
  return (
    <g data-slot={slot} data-active={active ? "true" : "false"}>
      <path
        d={d}
        fill="none"
        stroke={active ? CGT_COLORS.blue : CGT_COLORS.wireIdle}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeDasharray={dashed ? "4 4" : undefined}
        opacity={active ? 0.72 : 0.65}
      />
      {active && !reducedMotion ? (
        <motion.path
          data-slot="cgt-pulse"
          d={d}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth={2.25}
          strokeLinecap="round"
          initial={{ pathLength: 0.24, pathOffset: 0, opacity: 0.9 }}
          animate={{ pathOffset: [0, 0.76], opacity: [0.3, 1, 0.25] }}
          transition={{ duration: 1.5, ease: "linear", repeat: Number.POSITIVE_INFINITY }}
        />
      ) : null}
    </g>
  );
}

interface GatePortProps {
  cx: number;
  cy: number;
  active: boolean;
}

function GatePort({ cx, cy, active }: GatePortProps) {
  return (
    <circle
      data-slot="cgt-port"
      cx={cx}
      cy={cy}
      r={3.25}
      fill="var(--ui-card)"
      stroke={active ? CGT_COLORS.blue : CGT_COLORS.wireIdle}
      strokeWidth={1.5}
    />
  );
}

function GateWireDefs({ gradId, coords }: { gradId: string; coords: ConfidenceGateWireCoords }) {
  return (
    <defs>
      <linearGradient
        id={gradId}
        gradientUnits="userSpaceOnUse"
        x1={coords.leftOutX}
        y1={coords.midInY}
        x2={coords.autoInX}
        y2={coords.midInY}
      >
        <stop offset="0%" stopColor={CGT_COLORS.blue} stopOpacity={0.35} />
        <stop offset="50%" stopColor={CGT_COLORS.blue} stopOpacity={1} />
        <stop offset="100%" stopColor={CGT_COLORS.blue} stopOpacity={0.45} />
      </linearGradient>
    </defs>
  );
}

function GatePortGroup({
  coords,
  autoActive,
  humanActive,
}: {
  coords: ConfidenceGateWireCoords;
  autoActive: boolean;
  humanActive: boolean;
}) {
  return (
    <>
      <GatePort cx={coords.leftOutX} cy={coords.leftOutY} active />
      <GatePort cx={coords.midInX} cy={coords.midInY} active />
      <GatePort cx={coords.midOutX} cy={coords.midOutTopY} active={autoActive} />
      <GatePort cx={coords.autoInX} cy={coords.autoInY} active={autoActive} />
      <GatePort cx={coords.midOutX} cy={coords.midOutBottomY} active={humanActive} />
      <GatePort cx={coords.humanInX} cy={coords.humanInY} active={humanActive} />
    </>
  );
}

const buildWirePaths = (c: ConfidenceGateWireCoords) => ({
  inPath: `M ${c.leftOutX} ${c.leftOutY} H ${c.midInX}`,
  autoPath: buildElbowPath(c.midOutX, c.midOutTopY, c.autoInX, c.autoInY),
  humanPath: buildElbowPath(c.midOutX, c.midOutBottomY, c.humanInX, c.humanInY),
});

interface ConfidenceGateWiresProps {
  coords: ConfidenceGateWireCoords;
  latestRoute: ConfidenceGateRoute;
  reducedMotion: boolean;
}

function ConfidenceGateWires({ coords, latestRoute, reducedMotion }: ConfidenceGateWiresProps) {
  const uid = useId();
  const gradId = `${uid.replace(/[^a-zA-Z0-9_-]/g, "")}-pulse-grad`;
  const autoActive = latestRoute === "auto";
  const humanActive = latestRoute === "human";
  const { inPath, autoPath, humanPath } = buildWirePaths(coords);

  return (
    <svg
      aria-hidden="true"
      data-slot="cgt-wires"
      viewBox={`0 0 ${coords.width} ${coords.height}`}
      className="pointer-events-none absolute inset-0 z-0 h-full w-full overflow-visible @max-[760px]/cgt:hidden"
    >
      <GateWireDefs gradId={gradId} coords={coords} />
      <GateWireLine
        slot="cgt-wire-in"
        d={inPath}
        active
        gradId={gradId}
        reducedMotion={reducedMotion}
      />
      <GateWireLine
        slot="cgt-wire-auto"
        d={autoPath}
        active={autoActive}
        gradId={gradId}
        reducedMotion={reducedMotion}
      />
      <GateWireLine
        slot="cgt-wire-human"
        d={humanPath}
        active={humanActive}
        dashed
        gradId={gradId}
        reducedMotion={reducedMotion}
      />
      <GatePortGroup coords={coords} autoActive={autoActive} humanActive={humanActive} />
    </svg>
  );
}
interface GatePixelMarkProps {
  cells: readonly boolean[];
  fillClass: string;
}

function GatePixelMark({ cells, fillClass }: GatePixelMarkProps) {
  return (
    <span aria-hidden="true" className="grid size-3.5 shrink-0 grid-cols-3 gap-[1.5px]">
      {cells.map((on, idx) => (
        <span key={idx} className={cn("rounded-[0.5px]", on ? fillClass : "bg-transparent")} />
      ))}
    </span>
  );
}

interface GateMetricsBarProps {
  derived: ConfidenceGateDerived;
  ctx: ConfidenceGateViewContext;
}

function GateMetricsBar({ derived, ctx }: GateMetricsBarProps) {
  const { metrics } = derived;
  const { labels } = ctx;
  return (
    <dl data-slot="cgt-metrics" className={CGT_CLS.metricsList}>
      <div className={CGT_CLS.metricTile}>
        <dt className={CGT_CLS.metricTerm}>{labels.automatedMetric}</dt>
        <dd className={CGT_CLS.metricValue}>
          <output data-slot="cgt-metric-auto">{metrics.autoPct}%</output>
        </dd>
      </div>
      <div className={CGT_CLS.metricTile}>
        <dt className={CGT_CLS.metricTerm}>{labels.accuracyMetric}</dt>
        <dd className={CGT_CLS.metricValue}>
          <output data-slot="cgt-metric-accuracy">{metrics.accuracyPct}%</output>
        </dd>
      </div>
      <div className={CGT_CLS.metricTile}>
        <dt className={CGT_CLS.metricTerm}>{labels.caughtMetric}</dt>
        <dd className={CGT_CLS.metricValue}>
          <output data-slot="cgt-metric-caught">
            {labels.caughtOf(metrics.caughtWrong, metrics.totalWrong)}
          </output>
        </dd>
      </div>
    </dl>
  );
}

function GateBucketsGrid({ derived }: { derived: ConfidenceGateDerived }) {
  return (
    <div data-slot="cgt-buckets" className={CGT_CLS.bucketGrid}>
      {derived.buckets.map((bucket) => (
        <div
          key={bucket.index}
          data-slot="cgt-bucket"
          data-bucket-index={bucket.index}
          className={CGT_CLS.bucketCol}
        >
          {bucket.dots.map((dot) => (
            <span
              key={dot.id}
              data-slot="cgt-dot"
              data-kind={dot.kind}
              className={cgtDotClass(dot.kind)}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

const handleSliderKeyDown = (
  event: KeyboardEvent<HTMLInputElement>,
  threshold: number,
  min: number,
  onThresholdChange: (next: number) => void,
) => {
  const stepped = stepThresholdByKey(event.key, threshold, min);
  if (stepped === undefined) return;
  event.preventDefault();
  onThresholdChange(stepped);
};

function GateThresholdMarker({ pct, text }: { pct: number; text: string }) {
  const flagLeft = `clamp(20px, ${pct}%, calc(100% - 20px))`;
  return (
    <>
      <span
        aria-hidden="true"
        data-slot="cgt-threshold-line"
        style={{ left: `${pct}%` }}
        className={CGT_CLS.thresholdLine}
      />
      <span
        aria-hidden="true"
        data-slot="cgt-threshold-flag"
        style={{ left: flagLeft }}
        className={CGT_CLS.thresholdFlag}
      >
        {text}
      </span>
    </>
  );
}

interface GateHistogramPlotProps {
  derived: ConfidenceGateDerived;
  threshold: number;
  min: number;
  ctx: ConfidenceGateViewContext;
  onThresholdChange: (next: number) => void;
}

function GateHistogramPlot({
  derived,
  threshold,
  min,
  ctx,
  onThresholdChange,
}: GateHistogramPlotProps) {
  const { labels } = ctx;
  const { metrics, thresholdPct, thresholdText } = derived;

  return (
    <div data-slot="cgt-plot" className={CGT_CLS.plotShell}>
      <div className="mb-1 flex items-center justify-between text-[11px] leading-4 font-medium">
        <span className="text-commit-release">{labels.humanReviewLabel}</span>
        <span className="text-info">{labels.autoExecuteLabel}</span>
      </div>
      <div className={CGT_CLS.plotArea}>
        <input
          data-slot="cgt-slider"
          type="range"
          min={min}
          max={1}
          step={0.01}
          value={threshold}
          onChange={(event) => onThresholdChange(Number(event.target.value))}
          onKeyDown={(event) => handleSliderKeyDown(event, threshold, min, onThresholdChange)}
          aria-label={labels.sliderLabel}
          aria-valuetext={labels.sliderValueText(thresholdText, metrics.autoPct)}
          className={CGT_CLS.rangeInput}
        />
        <GateBucketsGrid derived={derived} />
        <GateThresholdMarker pct={thresholdPct} text={thresholdText} />
      </div>
      <div aria-hidden="true" className={CGT_CLS.axisRow}>
        <span>{derived.minTickText}</span>
        <span>{derived.midTickText}</span>
        <span>1.00</span>
      </div>
    </div>
  );
}

interface GateCenterCardProps {
  cardRef: RefObject<HTMLDivElement | null>;
  model?: ConfidenceGateModelInfo;
  derived: ConfidenceGateDerived;
  threshold: number;
  min: number;
  ctx: ConfidenceGateViewContext;
  onThresholdChange: (next: number) => void;
}

function GateCenterCard({
  cardRef,
  model,
  derived,
  threshold,
  min,
  ctx,
  onThresholdChange,
}: GateCenterCardProps) {
  const { labels, surface } = ctx;
  const modelName = model?.name ?? labels.defaultModelName;
  const modelSubtitle = model?.subtitle ?? labels.defaultModelSubtitle;

  return (
    <div ref={cardRef} data-slot="cgt-center-card" className={`${cgtCardClass(surface)} p-3.5`}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className={CGT_CLS.iconBox}>
            <GatePixelMark cells={MODEL_PIXEL_CELLS} fillClass="bg-palette-blue" />
          </span>
          <div className="min-w-0">
            <div className="truncate text-[13px] leading-4 font-semibold text-foreground">
              {modelName}
            </div>
            <div className="mt-0.5 truncate text-[11px] leading-4 text-muted-foreground">
              {modelSubtitle}
            </div>
          </div>
        </div>
        <span data-slot="cgt-total-badge" className={CGT_CLS.countBadge}>
          {labels.decisionsCount(derived.metrics.total)}
        </span>
      </div>

      <GateHistogramPlot
        derived={derived}
        threshold={threshold}
        min={min}
        ctx={ctx}
        onThresholdChange={onThresholdChange}
      />
      <GateMetricsBar derived={derived} ctx={ctx} />
    </div>
  );
}
function SourceGlyph({ kind }: { kind?: ConfidenceGateSourceIcon }) {
  const cls = "size-3.5 text-foreground";
  if (kind === "chat") return <MessageSquare aria-hidden="true" className={cls} />;
  if (kind === "ticket") return <Ticket aria-hidden="true" className={cls} />;
  if (kind === "webhook") return <Webhook aria-hidden="true" className={cls} />;
  return <Mail aria-hidden="true" className={cls} />;
}

const pickText = (value: string | undefined, fallback: string): string => value ?? fallback;

const resolveIncomingFields = (
  decision: ConfidenceGateDecision | undefined,
  labels: ConfidenceGateLabels,
) => ({
  sourceName: pickText(decision?.sourceName, labels.defaultSourceName),
  arrived: pickText(decision?.arrivedLabel, labels.defaultArrived),
  title: pickText(decision?.title, labels.emptyDecisionTitle),
  body: pickText(decision?.body, labels.emptyDecisionBody),
  prediction: pickText(decision?.prediction, "intent: pending"),
  scoreText: decision ? decision.score.toFixed(2) : "—",
});

interface GateIncomingCardProps {
  cardRef: RefObject<HTMLDivElement | null>;
  decision?: ConfidenceGateDecision;
  latestRoute: ConfidenceGateRoute;
  ctx: ConfidenceGateViewContext;
}

function GateIncomingCard({ cardRef, decision, latestRoute, ctx }: GateIncomingCardProps) {
  const fields = resolveIncomingFields(decision, ctx.labels);
  const dotFill = latestRoute === "auto" ? "bg-palette-blue" : "bg-palette-pink";

  return (
    <div
      ref={cardRef}
      data-slot="cgt-incoming-card"
      className={`${cgtCardClass(ctx.surface)} p-3.5`}
    >
      <div className="flex items-center gap-2.5">
        <span className={CGT_CLS.iconBox}>
          <SourceGlyph kind={decision?.sourceIcon} />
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

      <div className={CGT_CLS.eventBox}>
        <div className="truncate text-[13px] leading-5 font-semibold text-foreground">
          {fields.title}
        </div>
        <p className="mt-1 mb-0 line-clamp-3 text-xs leading-relaxed text-muted-foreground">
          {fields.body}
        </p>
      </div>

      <div data-slot="cgt-prediction-bar" className={CGT_CLS.predictionBar}>
        <GatePixelMark cells={MODEL_PIXEL_CELLS} fillClass={dotFill} />
        <code className="min-w-0 flex-1 truncate font-mono text-[11px] leading-4 text-foreground">
          {fields.prediction}
        </code>
        <span
          data-slot="cgt-score-pill"
          data-route={latestRoute}
          className={cgtScorePillClass(latestRoute)}
        >
          {fields.scoreText}
        </span>
      </div>
    </div>
  );
}

interface GateTargetTileProps {
  cardRef: RefObject<HTMLDivElement | null>;
  slot: string;
  countSlot: string;
  title: string;
  subtitle: string;
  count: number;
  active: boolean;
  surface: ConfidenceGateSurface;
  iconWrapClass: string;
  icon: ReactNode;
}

function GateTargetTile({
  cardRef,
  slot,
  countSlot,
  title,
  subtitle,
  count,
  active,
  surface,
  iconWrapClass,
  icon,
}: GateTargetTileProps) {
  return (
    <div
      ref={cardRef}
      data-slot={slot}
      data-active={active ? "true" : "false"}
      className={`${cgtCardClass(surface, active)} flex items-center gap-2.5 p-3`}
    >
      <span className={iconWrapClass}>{icon}</span>
      <div className="min-w-0 flex-1">
        <div className="truncate text-[13px] leading-4 font-semibold text-foreground">{title}</div>
        <div className="mt-0.5 truncate text-[11px] leading-4 text-muted-foreground">
          {subtitle}
        </div>
      </div>
      <output data-slot={countSlot} className={CGT_CLS.countPill}>
        {count}
      </output>
    </div>
  );
}

interface GateTargetsColumnProps {
  autoRef: RefObject<HTMLDivElement | null>;
  humanRef: RefObject<HTMLDivElement | null>;
  autoTarget?: ConfidenceGateTarget;
  humanTarget?: ConfidenceGateTarget;
  metrics: ConfidenceGateMetrics;
  latestRoute: ConfidenceGateRoute;
  ctx: ConfidenceGateViewContext;
}

function GateTargetsColumn({
  autoRef,
  humanRef,
  autoTarget,
  humanTarget,
  metrics,
  latestRoute,
  ctx,
}: GateTargetsColumnProps) {
  const { labels, surface } = ctx;
  return (
    <div data-slot="cgt-targets" className="flex min-w-0 flex-col gap-3">
      <GateTargetTile
        cardRef={autoRef}
        slot="cgt-target-auto"
        countSlot="cgt-auto-count"
        title={pickText(autoTarget?.title, labels.autoExecuteLabel)}
        subtitle={pickText(autoTarget?.subtitle, labels.autoTargetSubtitle)}
        count={metrics.autoCount}
        active={latestRoute === "auto"}
        surface={surface}
        iconWrapClass={CGT_CLS.autoIconWrap}
        icon={<Zap aria-hidden="true" className="size-4" />}
      />
      <GateTargetTile
        cardRef={humanRef}
        slot="cgt-target-human"
        countSlot="cgt-human-count"
        title={pickText(humanTarget?.title, labels.humanReviewLabel)}
        subtitle={pickText(humanTarget?.subtitle, labels.humanTargetSubtitle)}
        count={metrics.humanCount}
        active={latestRoute === "human"}
        surface={surface}
        iconWrapClass={CGT_CLS.humanIconWrap}
        icon={<GatePixelMark cells={HUMAN_PIXEL_CELLS} fillClass="bg-palette-pink" />}
      />
    </div>
  );
}
function useGateViewContext<TSource>(
  props: ConfidenceGateProps<TSource>,
): ConfidenceGateViewContext {
  const reducedMotion = Boolean(useReducedMotion());
  const labels = useMemo<ConfidenceGateLabels>(
    () => ({ ...DEFAULT_CONFIDENCE_GATE_LABELS, ...props.labels }),
    [props.labels],
  );
  const surface = props.surface ?? "clean";
  return useMemo(() => ({ surface, labels, reducedMotion }), [surface, labels, reducedMotion]);
}

function useGateThreshold<TSource>(props: ConfidenceGateProps<TSource>, min: number) {
  const { threshold, defaultThreshold, onThresholdChange } = props;
  const [internal, setInternal] = useState<number>(() =>
    clampThreshold(defaultThreshold ?? DEFAULT_THRESHOLD, min),
  );
  const controlled = threshold !== undefined;
  const value = clampThreshold(controlled ? threshold : internal, min);

  const update = useCallback(
    (nextRaw: number) => {
      const next = clampThreshold(nextRaw, min);
      if (!controlled) setInternal(next);
      onThresholdChange?.(next);
    },
    [controlled, min, onThresholdChange],
  );

  return { value, update };
}

interface ConfidenceGateStageProps {
  data: ConfidenceGateData;
  derived: ConfidenceGateDerived;
  threshold: number;
  min: number;
  ctx: ConfidenceGateViewContext;
  onThresholdChange: (next: number) => void;
}

function useGateStageRefs() {
  const stageRef = useRef<HTMLElement>(null);
  const leftRef = useRef<HTMLDivElement>(null);
  const midRef = useRef<HTMLDivElement>(null);
  const autoRef = useRef<HTMLDivElement>(null);
  const humanRef = useRef<HTMLDivElement>(null);
  const coords = useGateWireCoords({ stageRef, leftRef, midRef, autoRef, humanRef });
  return { stageRef, leftRef, midRef, autoRef, humanRef, coords };
}

function ConfidenceGateStage({
  data,
  derived,
  threshold,
  min,
  ctx,
  onThresholdChange,
}: ConfidenceGateStageProps) {
  const { stageRef, leftRef, midRef, autoRef, humanRef, coords } = useGateStageRefs();
  return (
    <section
      ref={stageRef}
      aria-label={ctx.labels.regionLabel}
      data-slot="cgt-stage"
      className={cgtStageGridClass}
    >
      <ConfidenceGateWires
        coords={coords}
        latestRoute={derived.latestRoute}
        reducedMotion={ctx.reducedMotion}
      />
      <GateIncomingCard
        cardRef={leftRef}
        decision={derived.latest}
        latestRoute={derived.latestRoute}
        ctx={ctx}
      />
      <GateCenterCard
        cardRef={midRef}
        model={data.model}
        derived={derived}
        threshold={threshold}
        min={min}
        ctx={ctx}
        onThresholdChange={onThresholdChange}
      />
      <GateTargetsColumn
        autoRef={autoRef}
        humanRef={humanRef}
        autoTarget={data.autoTarget}
        humanTarget={data.humanTarget}
        metrics={derived.metrics}
        latestRoute={derived.latestRoute}
        ctx={ctx}
      />
    </section>
  );
}

export function ConfidenceGate<TSource = ConfidenceGateData>(props: ConfidenceGateProps<TSource>) {
  const ctx = useGateViewContext(props);
  const min = normalizeMin(props.min);
  const windowSize = normalizeWindow(props.window);
  const adapted = useAdaptedData<ConfidenceGateData, TSource>(props);
  const thresholdState = useGateThreshold(props, min);
  const status = resolveDataStatus(props.status, isGateDataEmpty(adapted));
  const derived = useMemo(
    () => deriveConfidenceGate(adapted, thresholdState.value, min, windowSize),
    [adapted, thresholdState.value, min, windowSize],
  );
  const raw = props as ConfidenceGateProps<unknown>;

  return (
    <div
      data-slot="confidence-gate"
      data-surface={ctx.surface}
      data-status={status}
      data-route={derived.latestRoute}
      aria-busy={status === "loading" || undefined}
      className={cgtRootClass(props.className)}
      {...omitConfidenceGateProps(raw)}
    >
      <DataState
        status={status}
        labels={ctx.labels}
        skeletonRows={3}
        className={cgtStateWrapClass(ctx.surface)}
        {...pickDataStateProps(raw)}
      >
        {adapted ? (
          <ConfidenceGateStage
            data={adapted}
            derived={derived}
            threshold={thresholdState.value}
            min={min}
            ctx={ctx}
            onThresholdChange={thresholdState.update}
          />
        ) : null}
      </DataState>
    </div>
  );
}
