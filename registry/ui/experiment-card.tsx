// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatus,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export type LiftSentiment = "positive" | "negative" | "neutral";

export const ecRoot = [
  "group/ec @container/ec box-border grid grid-cols-1 min-w-0 w-full max-w-[340px] overflow-hidden font-sans text-[13px] text-card-foreground antialiased tabular-nums",
  "rounded-[14px] bg-card shadow-[0_0_0_1px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.06)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_2px_10px_rgba(0,0,0,0.45)]",
  "data-[surface=classic]:rounded-[20px] data-[surface=classic]:bg-muted/85 data-[surface=classic]:p-1 data-[surface=classic]:shadow-[0_0_0_1px_var(--ui-border),0_4px_14px_rgba(0,0,0,0.07)]",
].join(" ");

export const ecInner = [
  "grid grid-cols-1 min-w-0 bg-card",
  "group-data-[surface=classic]/ec:rounded-2xl group-data-[surface=classic]/ec:border group-data-[surface=classic]/ec:border-border/75 group-data-[surface=classic]/ec:shadow-2xs",
].join(" ");

export const ecHeadTrigger = [
  "absolute inset-0 z-0 cursor-pointer rounded-[inherit] border-0 bg-transparent p-0",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
].join(" ");

export const ecStatusPill =
  "inline-flex shrink-0 items-center gap-1 rounded-full px-1.5 py-0.5 text-[11px] leading-none font-medium";

export const STATUS_TONE_CLASSES: Record<ExperimentTone, string> = {
  green: "bg-success-soft text-success",
  red: "bg-destructive-soft text-destructive",
  amber: "bg-warning-soft text-warning",
  blue: "bg-info-soft text-info",
  violet: "bg-muted text-foreground",
  gray: "bg-muted text-muted-foreground",
};

export const STATUS_DOT_COLORS: Record<ExperimentTone, string> = {
  green: "var(--ui-success)",
  red: "var(--ui-destructive)",
  amber: "var(--ui-palette-amber)",
  blue: "var(--ui-signal)",
  violet: "var(--ui-palette-purple)",
  gray: "var(--ui-muted-foreground)",
};

export const ecLeadPill =
  "inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-1 text-[11px] leading-none font-medium tabular-nums";

export const ecLiftBadge =
  "inline-flex min-w-[46px] items-center justify-center rounded px-1.5 py-0.5 text-[11px] leading-none font-medium tabular-nums";

export const LIFT_SENTIMENT_CLASSES: Record<LiftSentiment, string> = {
  positive: "bg-success-soft text-success",
  negative: "bg-destructive-soft text-destructive",
  neutral: "bg-muted text-muted-foreground",
};

export const ecMetricSlider =
  "pointer-events-none absolute top-0.5 bottom-0.5 left-0.5 rounded-md bg-card shadow-2xs transition-transform duration-(--ui-duration-normal) ease-out";

export const ecMetricBtn = [
  "relative z-10 cursor-pointer truncate rounded-md border-0 bg-transparent px-2 py-1 text-[11px] font-medium transition-colors",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-1 focus-visible:outline-ring",
].join(" ");

export const ecVariantBtn = [
  "grid w-full cursor-pointer grid-cols-[20px_minmax(0,1fr)_auto_auto] items-center gap-x-2 gap-y-1.5 rounded-lg border-0 bg-transparent px-2 py-1.5 text-left transition-[background-color,opacity] duration-(--ui-duration-fast)",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-1 focus-visible:outline-ring",
].join(" ");

export const ecVariantBadge =
  "inline-flex size-5 shrink-0 items-center justify-center rounded-md text-[11px] font-semibold transition-colors duration-(--ui-duration-fast)";

export const ecBarTrack = "h-[3px] w-full overflow-hidden rounded-full bg-muted";

export const ecBarFill =
  "block h-full w-full origin-left rounded-full transition-transform duration-(--ui-duration-normal) ease-out";

export const ecCollapse =
  "grid transition-[grid-template-rows,opacity] duration-(--ui-duration-normal) ease-out";

export const ecFooter = [
  "flex min-h-11 items-center justify-between gap-2 border-t border-border/70 px-3.5 py-2 text-[11px] text-muted-foreground",
  "group-data-[surface=classic]/ec:border-t-0 group-data-[surface=classic]/ec:px-3 group-data-[surface=classic]/ec:py-2",
].join(" ");

export const ecActionBtn = [
  "inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-md border-0 bg-primary px-2.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  "group-data-[surface=classic]/ec:rounded-full group-data-[surface=classic]/ec:px-3",
].join(" ");
export type ExperimentCardSurface = "clean" | "classic";

export type ExperimentTone = "red" | "amber" | "green" | "blue" | "violet" | "gray";

export interface ExperimentVariant {
  id: string;
  key: string;
  name: string;
  values: Record<string, number>;
  control?: boolean;
  visitors?: number;
  confidence?: Record<string, number>;
  color?: string;
}

export interface ExperimentMetric {
  id: string;
  label: string;
  format?: (value: number) => string;
  lowerIsBetter?: boolean;
}

export interface ExperimentStatusTag {
  label: string;
  tone?: ExperimentTone;
}

export interface ExperimentAction {
  label: string | ((variant: ExperimentVariant) => string);
  onClick: (variant: ExperimentVariant) => void;
}

export interface ExperimentCardData {
  title: string;
  variants: readonly ExperimentVariant[];
  metrics: readonly ExperimentMetric[];
  status?: ExperimentStatusTag;
  note?: string;
}

export interface ExperimentCardLabels extends DataStateLabels {
  defaultTitle: string;
  baseline: string;
  baselineGroup: string;
  pickWinnerHint: string;
  visitors: (count: number) => string;
  confidence: (percent: number) => string;
  metricsGroup: string;
  variantsGroup: string;
  expandCard: (title: string) => string;
}

export interface ExperimentCardBaseProps
  extends Omit<ComponentProps<"article">, "title" | "children">, DataStatusProps {
  title?: ReactNode;
  metric?: string;
  defaultMetric?: string;
  onMetricChange?: (metricId: string) => void;
  winner?: string | null;
  defaultWinner?: string | null;
  onWinnerChange?: (variantId: string | null) => void;
  action?: ExperimentAction;
  hint?: ReactNode;
  trigger?: "hover" | "click";
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  surface?: ExperimentCardSurface;
  labels?: Partial<ExperimentCardLabels>;
}

export type ExperimentCardProps<TSource = ExperimentCardData> = ExperimentCardBaseProps &
  DataSourceProps<ExperimentCardData, TSource>;
export const DEFAULT_EXPERIMENT_CARD_LABELS: ExperimentCardLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无实验数据",
  defaultTitle: "实验卡片",
  baseline: "基准",
  baselineGroup: "基准组",
  pickWinnerHint: "选择胜出方案",
  visitors: (count) => `${count.toLocaleString("zh-CN")} 访客`,
  confidence: (percent) => `${percent}% 置信度`,
  metricsGroup: "切换实验指标",
  variantsGroup: "选择胜出方案",
  expandCard: (title) => `展开或收起实验卡片：${title}`,
};

export const VARIANT_COLORS = [
  "color-mix(in srgb, var(--ui-muted-foreground) 58%, var(--ui-border))",
  "var(--ui-signal)",
  "var(--ui-palette-purple)",
  "var(--ui-palette-amber)",
  "var(--ui-success)",
] as const;

function getVariantColor(variant: ExperimentVariant, index: number): string {
  return variant.color ?? VARIANT_COLORS[index % VARIANT_COLORS.length]!;
}

function getVariantSolidColor(variant: ExperimentVariant, index: number): string {
  if (variant.color) return variant.color;
  return index === 0 ? "var(--ui-primary)" : VARIANT_COLORS[index % VARIANT_COLORS.length]!;
}

export function findControlVariant(variants: readonly ExperimentVariant[]) {
  return variants.find((v) => v.control) ?? variants[0];
}

function getMetricValue(variant: ExperimentVariant, metricId: string): number {
  const raw = variant.values[metricId];
  return typeof raw === "number" && Number.isFinite(raw) ? raw : 0;
}

export function computeRelativeLift(value: number, baseline: number): number {
  if (!Number.isFinite(baseline) || baseline === 0) return 0;
  return ((value - baseline) / Math.abs(baseline)) * 100;
}

export function resolveLiftSentiment(lift: number, lowerIsBetter: boolean): LiftSentiment {
  if (Math.abs(lift) < 0.05) return "neutral";
  return (lowerIsBetter ? lift < 0 : lift > 0) ? "positive" : "negative";
}

export function formatLift(lift: number): string {
  if (Math.abs(lift) < 0.05) return "0.0%";
  return `${lift > 0 ? "+" : "−"}${Math.abs(lift).toFixed(1)}%`;
}

function formatMetricValue(value: number, metric?: ExperimentMetric): string {
  if (metric?.format) return metric.format(value);
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

interface LeadSummary {
  variant: ExperimentVariant;
  lift: number;
  sentiment: LiftSentiment;
  direction: "up" | "down" | "flat";
}

export function computeLeadSummary(
  variants: readonly ExperimentVariant[],
  metric: ExperimentMetric | undefined,
): LeadSummary | null {
  const control = findControlVariant(variants);
  if (!metric || !control) return null;
  const lower = Boolean(metric.lowerIsBetter);
  let leader = variants[0]!;
  let bestVal = getMetricValue(leader, metric.id);
  for (let i = 1; i < variants.length; i += 1) {
    const candidate = variants[i]!;
    const val = getMetricValue(candidate, metric.id);
    if (lower ? val < bestVal : val > bestVal) {
      leader = candidate;
      bestVal = val;
    }
  }
  const lift = computeRelativeLift(bestVal, getMetricValue(control, metric.id));
  const sentiment = resolveLiftSentiment(lift, lower);
  const direction = Math.abs(lift) < 0.05 ? "flat" : lift > 0 ? "up" : "down";
  return { variant: leader, lift, sentiment, direction };
}

function computeMaxMetricValue(variants: readonly ExperimentVariant[], metricId: string) {
  let max = 0;
  for (const variant of variants) {
    const val = Math.abs(getMetricValue(variant, metricId));
    if (val > max) max = val;
  }
  return max > 0 ? max : 1;
}

interface VariantMetricInput {
  variant: ExperimentVariant;
  index: number;
  metric: ExperimentMetric;
  controlValue: number;
  maxValue: number;
  isControl: boolean;
  isWinner: boolean;
}

function buildVariantMetrics(input: VariantMetricInput) {
  const { variant, index, metric, controlValue, maxValue, isControl, isWinner } = input;
  const val = getMetricValue(variant, metric.id);
  const lift = isControl ? 0 : computeRelativeLift(val, controlValue);
  const sentiment = isControl
    ? "neutral"
    : resolveLiftSentiment(lift, Boolean(metric.lowerIsBetter));
  const barRatio = Math.max(0.06, Math.min(1, Math.abs(val) / maxValue));
  const color = getVariantColor(variant, index);
  const badgeStyle = isWinner
    ? {
        backgroundColor: getVariantSolidColor(variant, index),
        color: "var(--ui-primary-foreground)",
      }
    : { backgroundColor: `color-mix(in srgb, ${color} 18%, transparent)` };
  return { lift, sentiment, barRatio, color, badgeStyle };
}

function useControllable<T>(
  controlled: T | undefined,
  initial: T,
  onChange?: (next: T) => void,
): [T, (next: T) => void] {
  const [inner, setInner] = useState(initial);
  const value = controlled !== undefined ? controlled : inner;
  const update = (next: T) => {
    if (controlled === undefined) setInner(next);
    onChange?.(next);
  };
  return [value, update];
}

function formatVariantFootnote(
  variant: ExperimentVariant,
  metricId: string,
  isControl: boolean,
  labels: ExperimentCardLabels,
): string {
  const parts: string[] = [variant.key];
  if (typeof variant.visitors === "number") parts.push(labels.visitors(variant.visitors));
  if (isControl) {
    parts.push(labels.baselineGroup);
  } else {
    const conf = variant.confidence?.[metricId];
    if (typeof conf === "number") parts.push(labels.confidence(conf));
  }
  return parts.join(" · ");
}

function stripExperimentCardProps<TSource>(props: ExperimentCardProps<TSource>) {
  const {
    data: _d,
    adapter: _a,
    status: _s,
    error: _e,
    onRetry: _r,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    title: _t,
    metric: _m,
    defaultMetric: _dm,
    onMetricChange: _om,
    winner: _w,
    defaultWinner: _dw,
    onWinnerChange: _ow,
    action: _ac,
    hint: _h,
    trigger: _tr,
    open: _o,
    defaultOpen: _do,
    onOpenChange: _oo,
    surface: _sf,
    labels: _l,
    className: _c,
    ...rest
  } = props;
  return rest;
}

function interpolateRecord(
  from: Record<string, number>,
  to: Record<string, number>,
  progress: number,
): Record<string, number> {
  const next: Record<string, number> = {};
  for (const key of Object.keys(to)) {
    const target = to[key] ?? 0;
    const start = from[key] ?? target;
    next[key] = start + (target - start) * progress;
  }
  return next;
}

function hasValueDelta(from: Record<string, number>, to: Record<string, number>): boolean {
  const keys = Object.keys(to);
  if (keys.length !== Object.keys(from).length) return true;
  return keys.some((key) => Math.abs((from[key] ?? 0) - (to[key] ?? 0)) > 1e-4);
}

const ROLLING_DURATION_MS = 260;

function useRollingNumbers(
  targets: Record<string, number>,
  reducedMotion: boolean,
): Record<string, number> {
  const [displayed, setDisplayed] = useState<Record<string, number>>(targets);
  const currentRef = useRef<Record<string, number>>(targets);

  useEffect(() => {
    if (reducedMotion || !hasValueDelta(currentRef.current, targets)) {
      currentRef.current = targets;
      setDisplayed(targets);
      return;
    }
    const startValues = { ...currentRef.current };
    const startedAt = performance.now();
    let frameId = 0;
    const tick = (now: number) => {
      const ratio = Math.min(1, (now - startedAt) / ROLLING_DURATION_MS);
      const next =
        ratio >= 1 ? targets : interpolateRecord(startValues, targets, 1 - (1 - ratio) ** 3);
      currentRef.current = next;
      setDisplayed(next);
      if (ratio < 1) frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [targets, reducedMotion]);

  return reducedMotion ? targets : displayed;
}
const StatusPulseDot = ({ color, reducedMotion }: { color: string; reducedMotion: boolean }) => (
  <svg viewBox="0 0 10 10" className="size-2.5 shrink-0" aria-hidden="true">
    <circle
      cx="5"
      cy="5"
      r="4.2"
      fill={color}
      fillOpacity="0.24"
      className={reducedMotion ? undefined : "animate-pulse"}
    />
    <circle cx="5" cy="5" r="2" fill={color} />
  </svg>
);

const TrendArrowIcon = ({ direction }: { direction: LeadSummary["direction"] }) => {
  if (direction === "flat") return null;
  const path =
    direction === "up"
      ? "M1.5 8.5 4.8 5.2 7 7.4 10.5 3.5M7.8 3.5h2.7v2.7"
      : "M1.5 3.5 4.8 6.8 7 4.6 10.5 8.5M7.8 8.5h2.7V5.8";
  return (
    <svg viewBox="0 0 12 12" fill="none" className="size-3 shrink-0" aria-hidden="true">
      <path
        d={path}
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

interface MiniBarChartProps {
  variants: readonly ExperimentVariant[];
  metric?: ExperimentMetric;
  isOpen: boolean;
  hoveredId: string | null;
  onHoverVariant: (id: string | null) => void;
}

const MiniBarChart = ({
  variants,
  metric,
  isOpen,
  hoveredId,
  onHoverVariant,
}: MiniBarChartProps) => {
  const metricId = metric?.id ?? "";
  const maxVal = computeMaxMetricValue(variants, metricId);

  return (
    <div
      data-slot="experiment-card-mini-chart"
      aria-hidden="true"
      onMouseLeave={isOpen ? () => onHoverVariant(null) : undefined}
      className={cn(
        "relative z-10 flex size-9 shrink-0 items-end justify-center gap-[3px] rounded-lg bg-muted/85 px-1.5 pt-2 pb-1.5",
        isOpen ? "pointer-events-auto" : "pointer-events-none",
      )}
    >
      {variants.map((variant, index) => {
        const ratio = Math.max(
          0.22,
          Math.min(1, Math.abs(getMetricValue(variant, metricId)) / maxVal),
        );
        const isHot = hoveredId === variant.id;
        const isDimmed = hoveredId !== null && !isHot;
        return (
          <span
            key={variant.id}
            data-variant={variant.id}
            onMouseEnter={isOpen ? () => onHoverVariant(variant.id) : undefined}
            style={{
              height: `${Math.round(ratio * 100)}%`,
              backgroundColor: getVariantColor(variant, index),
            }}
            className={cn(
              "w-[5px] origin-bottom rounded-[2px] transition-[height,transform,opacity] duration-(--ui-duration-normal) ease-out",
              isHot && "scale-x-125",
              isDimmed && "opacity-35",
            )}
          />
        );
      })}
    </div>
  );
};

const LeadBadge = ({ lead }: { lead: LeadSummary | null }) => {
  if (!lead) return null;
  return (
    <span
      data-slot="experiment-card-lead"
      data-sentiment={lead.sentiment}
      className={cn(
        "pointer-events-none relative z-10",
        ecLeadPill,
        LIFT_SENTIMENT_CLASSES[lead.sentiment],
      )}
    >
      <span className="font-semibold">{lead.variant.key}</span>
      <TrendArrowIcon direction={lead.direction} />
      <span>{formatLift(lead.lift)}</span>
    </span>
  );
};

const StatusMetaRow = ({
  status,
  note,
  reducedMotion,
}: {
  status?: ExperimentStatusTag;
  note?: string;
  reducedMotion: boolean;
}) => {
  if (!status && !note) return null;
  const tone = status?.tone ?? "gray";
  return (
    <div className="mt-1 flex min-w-0 items-center gap-1.5">
      {status && (
        <span
          data-slot="experiment-card-status"
          className={cn(ecStatusPill, STATUS_TONE_CLASSES[tone])}
        >
          <StatusPulseDot color={STATUS_DOT_COLORS[tone]} reducedMotion={reducedMotion} />
          <span>{status.label}</span>
        </span>
      )}
      {note && <span className="truncate text-[11px] text-muted-foreground">{note}</span>}
    </div>
  );
};

interface ExperimentCardHeadProps {
  titleId: string;
  bodyId: string;
  title: ReactNode;
  titleText: string;
  status?: ExperimentStatusTag;
  note?: string;
  variants: readonly ExperimentVariant[];
  metric?: ExperimentMetric;
  lead: LeadSummary | null;
  isOpen: boolean;
  hoveredId: string | null;
  reducedMotion: boolean;
  labels: ExperimentCardLabels;
  triggerRef: RefObject<HTMLButtonElement | null>;
  onToggleOpen: () => void;
  onHoverVariant: (id: string | null) => void;
}

const ExperimentCardHead = ({
  titleId,
  bodyId,
  title,
  titleText,
  status,
  note,
  variants,
  metric,
  lead,
  isOpen,
  hoveredId,
  reducedMotion,
  labels,
  triggerRef,
  onToggleOpen,
  onHoverVariant,
}: ExperimentCardHeadProps) => (
  <div
    data-slot="experiment-card-header"
    className="relative flex min-h-16 items-center gap-2.5 px-3.5 py-2.5"
  >
    <button
      ref={triggerRef}
      type="button"
      aria-expanded={isOpen}
      aria-controls={bodyId}
      aria-label={labels.expandCard(titleText)}
      onClick={onToggleOpen}
      className={ecHeadTrigger}
    />
    <MiniBarChart
      variants={variants}
      metric={metric}
      isOpen={isOpen}
      hoveredId={hoveredId}
      onHoverVariant={onHoverVariant}
    />
    <div className="pointer-events-none relative z-10 min-w-0 flex-1">
      <p id={titleId} className="m-0 truncate text-[13px] leading-snug font-medium text-foreground">
        {title}
      </p>
      <StatusMetaRow status={status} note={note} reducedMotion={reducedMotion} />
    </div>
    <LeadBadge lead={lead} />
  </div>
);

const ExperimentCardEmptyShell = ({
  props,
  status,
  titleId,
  labels,
}: {
  props: ExperimentCardBaseProps;
  status: DataStatus;
  titleId: string;
  labels: ExperimentCardLabels;
}) => (
  <div className="px-3.5 py-3">
    <p id={titleId} className="m-0 mb-2 truncate text-[13px] font-medium text-foreground">
      {props.title ?? labels.defaultTitle}
    </p>
    <DataState
      status={status}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={labels}
      skeletonRows={3}
    />
  </div>
);
const CheckIcon = () => (
  <svg viewBox="0 0 12 12" fill="none" className="size-3" aria-hidden="true">
    <path
      d="M2.5 6.3 4.9 8.6 9.5 3.6"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

function moveMetricFocus(
  idx: number,
  e: KeyboardEvent<HTMLButtonElement>,
  metrics: readonly ExperimentMetric[],
  refs: (HTMLButtonElement | null)[],
  onSelect: (id: string) => void,
) {
  if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
  e.preventDefault();
  const nextIdx = (idx + (e.key === "ArrowRight" ? 1 : -1) + metrics.length) % metrics.length;
  const target = metrics[nextIdx];
  if (!target) return;
  onSelect(target.id);
  refs[nextIdx]?.focus();
}

interface MetricSwitcherProps {
  metrics: readonly ExperimentMetric[];
  activeMetricId: string;
  legend: string;
  onSelectMetric: (id: string) => void;
}

const MetricSwitcher = (p: MetricSwitcherProps) => {
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  if (p.metrics.length <= 1) return null;
  const activeIdx = Math.max(
    0,
    p.metrics.findIndex((m) => m.id === p.activeMetricId),
  );
  const sliderStyle = {
    width: `calc((100% - 4px) / ${p.metrics.length})`,
    transform: `translateX(${activeIdx * 100}%)`,
  };
  return (
    <fieldset data-slot="experiment-card-metrics" className="m-0 min-w-0 border-0 px-3 pt-2.5 pb-1">
      <legend className="sr-only">{p.legend}</legend>
      <div
        style={{ gridTemplateColumns: `repeat(${p.metrics.length}, minmax(0, 1fr))` }}
        className="relative grid rounded-lg bg-muted/80 p-0.5"
      >
        <span aria-hidden="true" style={sliderStyle} className={ecMetricSlider} />
        {p.metrics.map((m, idx) => (
          <button
            key={m.id}
            ref={(n) => {
              btnRefs.current[idx] = n;
            }}
            type="button"
            aria-pressed={m.id === p.activeMetricId}
            onClick={() => p.onSelectMetric(m.id)}
            onKeyDown={(e) => moveMetricFocus(idx, e, p.metrics, btnRefs.current, p.onSelectMetric)}
            className={cn(
              ecMetricBtn,
              m.id === p.activeMetricId
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {m.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
};

interface VariantRowProps extends VariantMetricInput {
  displayValue: number;
  isHot: boolean;
  isDimmed: boolean;
  baselineLabel: string;
  onToggleWinner: (id: string) => void;
  onHoverVariant: (id: string | null) => void;
}

const VariantRow = (p: VariantRowProps) => {
  const m = buildVariantMetrics(p);
  const rowCls = cn(
    ecVariantBtn,
    p.isHot ? "bg-muted/75" : "hover:bg-muted/60",
    p.isDimmed && "opacity-55",
  );
  return (
    <button
      type="button"
      data-slot="experiment-card-variant"
      data-variant={p.variant.id}
      aria-pressed={p.isWinner}
      onClick={() => p.onToggleWinner(p.variant.id)}
      onMouseEnter={() => p.onHoverVariant(p.variant.id)}
      onMouseLeave={() => p.onHoverVariant(null)}
      onFocus={() => p.onHoverVariant(p.variant.id)}
      onBlur={() => p.onHoverVariant(null)}
      className={rowCls}
    >
      <span
        aria-hidden="true"
        style={m.badgeStyle}
        className={cn(ecVariantBadge, !p.isWinner && "text-foreground")}
      >
        {p.isWinner ? <CheckIcon /> : p.variant.key}
      </span>
      <span className="truncate text-xs font-medium text-foreground">{p.variant.name}</span>
      <span
        data-slot="experiment-card-value"
        className="font-mono text-xs font-medium text-foreground tabular-nums"
      >
        {formatMetricValue(p.displayValue, p.metric)}
      </span>
      <span
        data-slot="experiment-card-lift"
        data-sentiment={m.sentiment}
        className={cn(ecLiftBadge, LIFT_SENTIMENT_CLASSES[m.sentiment])}
      >
        {p.isControl ? p.baselineLabel : formatLift(m.lift)}
      </span>
      <span className={cn("col-span-3 col-start-2", ecBarTrack)} aria-hidden="true">
        <span
          style={{ backgroundColor: m.color, transform: `scaleX(${m.barRatio})` }}
          className={ecBarFill}
        />
      </span>
    </button>
  );
};

const FooterBar = ({
  outputText,
  selectedWinner,
  action,
}: {
  outputText: ReactNode;
  selectedWinner?: ExperimentVariant;
  action?: ExperimentAction;
}) => {
  const label =
    selectedWinner && action
      ? typeof action.label === "function"
        ? action.label(selectedWinner)
        : action.label
      : null;
  return (
    <div data-slot="experiment-card-footer" className={ecFooter}>
      <output className="min-w-0 truncate">{outputText}</output>
      {selectedWinner && action && label && (
        <button
          type="button"
          data-slot="experiment-card-action"
          onClick={() => action.onClick(selectedWinner)}
          className={ecActionBtn}
        >
          {label}
        </button>
      )}
    </div>
  );
};

interface ExperimentCardBodyProps {
  variants: readonly ExperimentVariant[];
  metrics: readonly ExperimentMetric[];
  activeMetric: ExperimentMetric;
  displayedValues: Record<string, number>;
  winnerId: string | null;
  hoveredId: string | null;
  hint?: ReactNode;
  action?: ExperimentAction;
  labels: ExperimentCardLabels;
  onSelectMetric: (id: string) => void;
  onToggleWinner: (id: string) => void;
  onHoverVariant: (id: string | null) => void;
}

const ExperimentCardBody = (p: ExperimentCardBodyProps) => {
  const control = findControlVariant(p.variants);
  const controlVal = control ? getMetricValue(control, p.activeMetric.id) : 0;
  const maxVal = computeMaxMetricValue(p.variants, p.activeMetric.id);
  const selectedWinner = p.winnerId ? p.variants.find((v) => v.id === p.winnerId) : undefined;
  const focused = p.hoveredId ? p.variants.find((v) => v.id === p.hoveredId) : selectedWinner;
  const outputText = focused
    ? formatVariantFootnote(focused, p.activeMetric.id, focused.id === control?.id, p.labels)
    : (p.hint ?? p.labels.pickWinnerHint);
  return (
    <div data-slot="experiment-card-body" className="border-t border-border/70">
      <MetricSwitcher
        metrics={p.metrics}
        activeMetricId={p.activeMetric.id}
        legend={p.labels.metricsGroup}
        onSelectMetric={p.onSelectMetric}
      />
      <fieldset
        data-slot="experiment-card-variants"
        className="m-0 grid min-w-0 gap-0.5 border-0 px-2 py-2"
      >
        <legend className="sr-only">{p.labels.variantsGroup}</legend>
        {p.variants.map((variant, index) => (
          <VariantRow
            key={variant.id}
            variant={variant}
            index={index}
            metric={p.activeMetric}
            displayValue={
              p.displayedValues[variant.id] ?? getMetricValue(variant, p.activeMetric.id)
            }
            maxValue={maxVal}
            controlValue={controlVal}
            isControl={variant.id === control?.id}
            isWinner={p.winnerId === variant.id}
            isHot={p.hoveredId === variant.id}
            isDimmed={p.hoveredId !== null && p.hoveredId !== variant.id}
            baselineLabel={p.labels.baseline}
            onToggleWinner={p.onToggleWinner}
            onHoverVariant={p.onHoverVariant}
          />
        ))}
      </fieldset>
      <FooterBar outputText={outputText} selectedWinner={selectedWinner} action={p.action} />
    </div>
  );
};
function useHoverOpenGate(isOpen: boolean, setOpen: (next: boolean) => void) {
  const hoverOpenedAtRef = useRef(0);
  const openFromHover = () => {
    if (!isOpen) hoverOpenedAtRef.current = Date.now();
    setOpen(true);
  };
  const closeAll = () => {
    hoverOpenedAtRef.current = 0;
    setOpen(false);
  };
  const toggleFromClick = () => {
    if (isOpen && Date.now() - hoverOpenedAtRef.current < 250) {
      hoverOpenedAtRef.current = 0;
      return;
    }
    setOpen(!isOpen);
  };
  return { openFromHover, closeAll, toggleFromClick };
}

function useExperimentCardState(
  props: ExperimentCardBaseProps,
  data: ExperimentCardData | undefined,
) {
  const [isOpen, updateOpen] = useControllable(
    props.open,
    props.defaultOpen ?? false,
    props.onOpenChange,
  );
  const [rawMetric, selectMetric] = useControllable(
    props.metric,
    props.defaultMetric ?? data?.metrics[0]?.id ?? "",
    props.onMetricChange,
  );
  const [winnerId, updateWinner] = useControllable(
    props.winner,
    props.defaultWinner ?? null,
    props.onWinnerChange,
  );
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const activeMetric = data?.metrics.find((m) => m.id === rawMetric) ?? data?.metrics[0];
  const setOpen = (next: boolean) => {
    if (!next) setHoveredId(null);
    updateOpen(next);
  };
  const gate = useHoverOpenGate(isOpen, setOpen);
  const toggleWinner = (id: string) => updateWinner(winnerId === id ? null : id);
  return {
    isOpen,
    setOpen,
    ...gate,
    activeMetric,
    selectMetric,
    winnerId,
    toggleWinner,
    hoveredId,
    setHoveredId,
  };
}

function useCardEscapeClose(
  articleRef: RefObject<HTMLElement | null>,
  triggerRef: RefObject<HTMLButtonElement | null>,
  isOpen: boolean,
  onClose: () => void,
) {
  useEffect(() => {
    const node = articleRef.current;
    if (!node || !isOpen) return;
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      onClose();
      triggerRef.current?.focus();
    };
    node.addEventListener("keydown", onKeyDown);
    return () => node.removeEventListener("keydown", onKeyDown);
  }, [articleRef, triggerRef, isOpen, onClose]);
}

function buildHoverHandlers(
  settled: ExperimentCardData | undefined,
  trigger: ExperimentCardBaseProps["trigger"],
  onEnter: () => void,
  onLeave: () => void,
) {
  if (!settled || (trigger ?? "hover") !== "hover") return {};
  return { onMouseEnter: onEnter, onMouseLeave: onLeave };
}

function useMetricPresentation(
  settled: ExperimentCardData,
  activeMetric: ExperimentMetric | undefined,
  reducedMotion: boolean,
) {
  const metricId = activeMetric?.id ?? "";
  const targets = useMemo(() => {
    const map: Record<string, number> = {};
    for (const v of settled.variants) map[v.id] = getMetricValue(v, metricId);
    return map;
  }, [settled.variants, metricId]);
  const displayedValues = useRollingNumbers(targets, reducedMotion);
  const lead = useMemo(
    () => computeLeadSummary(settled.variants, activeMetric),
    [settled.variants, activeMetric],
  );
  return { displayedValues, lead };
}

const CollapsePanel = ({
  bodyId,
  isOpen,
  children,
}: {
  bodyId: string;
  isOpen: boolean;
  children: ReactNode;
}) => (
  <div
    id={bodyId}
    data-slot="experiment-card-collapse"
    inert={!isOpen || undefined}
    className={cn(ecCollapse, isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}
  >
    <div className="min-h-0 overflow-hidden">{children}</div>
  </div>
);

interface SettledProps {
  settled: ExperimentCardData;
  props: ExperimentCardBaseProps;
  titleId: string;
  bodyId: string;
  labels: ExperimentCardLabels;
  reducedMotion: boolean;
  triggerRef: RefObject<HTMLButtonElement | null>;
  state: ReturnType<typeof useExperimentCardState>;
}

const ExperimentCardSettled = (c: SettledProps) => {
  const { settled, props, titleId, bodyId, labels, reducedMotion, triggerRef, state } = c;
  const { displayedValues, lead } = useMetricPresentation(
    settled,
    state.activeMetric,
    reducedMotion,
  );
  const title = props.title ?? settled.title;
  const titleText = typeof title === "string" ? title : settled.title;
  return (
    <>
      <ExperimentCardHead
        titleId={titleId}
        bodyId={bodyId}
        title={title}
        titleText={titleText}
        status={settled.status}
        note={settled.note}
        variants={settled.variants}
        metric={state.activeMetric}
        lead={lead}
        isOpen={state.isOpen}
        hoveredId={state.hoveredId}
        reducedMotion={reducedMotion}
        labels={labels}
        triggerRef={triggerRef}
        onToggleOpen={state.toggleFromClick}
        onHoverVariant={state.setHoveredId}
      />
      {state.activeMetric && (
        <CollapsePanel bodyId={bodyId} isOpen={state.isOpen}>
          <ExperimentCardBody
            variants={settled.variants}
            metrics={settled.metrics}
            activeMetric={state.activeMetric}
            displayedValues={displayedValues}
            winnerId={state.winnerId}
            hoveredId={state.hoveredId}
            hint={props.hint}
            action={props.action}
            labels={labels}
            onSelectMetric={state.selectMetric}
            onToggleWinner={state.toggleWinner}
            onHoverVariant={state.setHoveredId}
          />
        </CollapsePanel>
      )}
    </>
  );
};

const ExperimentCardInner = ({
  settled,
  status,
  props,
  titleId,
  bodyId,
  labels,
  reducedMotion,
  triggerRef,
  state,
}: Omit<SettledProps, "settled"> & {
  settled: ExperimentCardData | undefined;
  status: ReturnType<typeof resolveDataStatus>;
}) =>
  settled ? (
    <ExperimentCardSettled
      settled={settled}
      props={props}
      titleId={titleId}
      bodyId={bodyId}
      labels={labels}
      reducedMotion={reducedMotion}
      triggerRef={triggerRef}
      state={state}
    />
  ) : (
    <ExperimentCardEmptyShell props={props} status={status} titleId={titleId} labels={labels} />
  );

export function ExperimentCard<TSource = ExperimentCardData>(props: ExperimentCardProps<TSource>) {
  const data = useAdaptedData(props);
  const isMissing = !data || data.variants.length === 0 || data.metrics.length === 0;
  const status = resolveDataStatus(props.status, isMissing);
  const settled = status === "success" && !isMissing ? data : undefined;
  const reducedMotion = Boolean(useReducedMotion());
  const labels = useMemo(
    () => ({ ...DEFAULT_EXPERIMENT_CARD_LABELS, ...props.labels }),
    [props.labels],
  );
  const titleId = useId();
  const bodyId = useId();
  const articleRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const state = useExperimentCardState(props, settled);
  const hover = buildHoverHandlers(settled, props.trigger, state.openFromHover, state.closeAll);
  useCardEscapeClose(articleRef, triggerRef, Boolean(settled && state.isOpen), state.closeAll);
  return (
    <article
      ref={articleRef}
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      data-slot="experiment-card"
      data-surface={props.surface ?? "clean"}
      data-status={status}
      data-open={String(Boolean(settled && state.isOpen))}
      className={cn(ecRoot, props.className)}
      {...hover}
      {...stripExperimentCardProps(props)}
    >
      <div className={ecInner}>
        <ExperimentCardInner
          settled={settled}
          status={status}
          props={props}
          titleId={titleId}
          bodyId={bodyId}
          labels={labels}
          reducedMotion={reducedMotion}
          triggerRef={triggerRef}
          state={state}
        />
      </div>
    </article>
  );
}
