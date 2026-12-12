"use client";

/**
 * ChangeSummary：一卡一行的指标变化列表，回答「相较上次发生了什么」。
 * 每行包含指标名、按好坏着色的趋势箭头与百分比、大号 tabular-nums 当前值；
 * 数值型 value 在变化时做 tween 滚动动画，hover 行浮现基期值，可挂迷你走势。
 */
import { cn } from "@matt-ui/utils";
import { ArrowDownRight, ArrowUpRight, ListFilter, Minus } from "lucide-react";
import { useEffect, useId, useState } from "react";
import type { ReactNode } from "react";
import type {
  ChangeSummaryDirection,
  ChangeSummaryIntent,
  ChangeSummaryMetric,
  ChangeSummaryProps,
} from "./change-summary.types.js";
import {
  CHANGE_SUMMARY_FOCUS_RING,
  CHANGE_SUMMARY_PCT_CLASS,
  CHANGE_SUMMARY_SPARK_CLASS,
  CHANGE_SUMMARY_TONE_CLASS,
  changeSummaryVariants,
} from "./change-summary.variants.js";

const TWEEN_MS = 640;

const formatCompact = (value: number): string =>
  new Intl.NumberFormat("en-US", {
    notation: Math.abs(value) >= 10000 ? "compact" : "standard",
    maximumFractionDigits: Math.abs(value) >= 10000 ? 1 : Number.isInteger(value) ? 0 : 1,
  }).format(value);

const formatNumber = (metric: ChangeSummaryMetric, value: number): string => {
  const formatted = metric.format ? metric.format(value) : formatCompact(value);
  return metric.unit ? `${formatted}${metric.unit}` : formatted;
};

/** 基期值用全精度千分位，hover 时让用户读到确切数字 */
const formatBaseline = (metric: ChangeSummaryMetric, value: number): string => {
  if (metric.format) return formatNumber(metric, value);
  const formatted = new Intl.NumberFormat("en-US", {
    maximumFractionDigits: Number.isInteger(value) ? 0 : 2,
  }).format(value);
  return metric.unit ? `${formatted}${metric.unit}` : formatted;
};

const isNumericValue = (value: ReactNode): value is number =>
  typeof value === "number" && Number.isFinite(value);

/** 数值 tween：值变化时从上一个目标值平滑滚动到新值；reduced-motion 直接跳变 */
const useTweenedNumber = (target: number): number => {
  const [display, setDisplay] = useState(target);
  const [anim, setAnim] = useState<{ from: number; target: number } | null>(null);

  const reduced =
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 渲染期派生：目标变化时以当前展示值为起点登记新补间，进行中的动画平滑续接；
  // reduced-motion 直接对齐终值
  if (anim?.target !== target) {
    if (reduced) {
      if (display !== target) setDisplay(target);
      if (anim !== null) setAnim(null);
    } else {
      setAnim({ from: display, target });
    }
  }

  useEffect(() => {
    if (!anim || reduced) return undefined;
    const { from, target: end } = anim;
    if (from === end) return undefined;
    let frame = 0;
    let start: number | undefined;
    const step = (now: number) => {
      start ??= now;
      const progress = Math.min(1, (now - start) / TWEEN_MS);
      const eased = 1 - (1 - progress) ** 3;
      setDisplay(progress >= 1 ? end : from + (end - from) * eased);
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [anim, reduced]);
  return display;
};

interface TrendInfo {
  direction: ChangeSummaryDirection;
  intent: ChangeSummaryIntent;
  percentText?: string;
  baseline?: number;
}

/** 由前后值推导方向与百分比文本；基期为 0 时只分涨跌 */
const deriveShift = (
  value: number,
  previous: number,
): { direction: ChangeSummaryDirection; percentText?: string } => {
  if (previous === 0) return { direction: value === 0 ? "flat" : "up" };
  const ratio = (value - previous) / Math.abs(previous);
  return {
    direction: Math.abs(ratio) < 0.0005 ? "flat" : ratio > 0 ? "up" : "down",
    percentText: `${ratio >= 0 ? "+" : "−"}${(Math.abs(ratio) * 100).toFixed(1).replace(/\.0$/, "")}%`,
  };
};

/** 按涨跌方向与用户声明的好坏方向推导着色意图 */
const deriveIntent = (
  metric: ChangeSummaryMetric,
  direction: ChangeSummaryDirection,
): ChangeSummaryIntent => {
  if (metric.intent) return metric.intent;
  if (direction === "flat" || !metric.goodWhen) return "neutral";
  return direction === metric.goodWhen ? "positive" : "negative";
};

/** 由 value/previousValue 推导方向、好坏与百分比；显式字段优先 */
const deriveTrend = (metric: ChangeSummaryMetric): TrendInfo => {
  const value = isNumericValue(metric.value) ? metric.value : undefined;
  const previous = metric.previousValue;
  const shift =
    value !== undefined && previous !== undefined
      ? deriveShift(value, previous)
      : { direction: "flat" as const, percentText: undefined };
  const direction = metric.direction ?? shift.direction;
  return {
    direction,
    intent: deriveIntent(metric, direction),
    percentText: metric.change ?? shift.percentText,
    baseline: previous,
  };
};

const DIRECTION_ICON: Record<ChangeSummaryDirection, ReactNode> = {
  up: <ArrowUpRight aria-hidden="true" className="size-3" />,
  down: <ArrowDownRight aria-hidden="true" className="size-3" />,
  flat: <Minus aria-hidden="true" className="size-3" />,
};

/** 迷你走势：容器等高，柱高按最大值归一化，保留 14% 底线避免空白 */
const Sparkline = ({ values }: { values: number[] }) => {
  const slice = values.slice(-12);
  const max = Math.max(...slice, 1);
  return (
    <span
      aria-hidden="true"
      className="flex h-5 w-14 shrink-0 items-end gap-[2px]"
      data-slot="change-summary-sparkline"
    >
      {slice.map((value, index) => (
        <span
          key={index}
          className={cn(
            "min-h-[3px] flex-1 rounded-[1px] transition-colors",
            CHANGE_SUMMARY_SPARK_CLASS,
          )}
          style={{ height: `${Math.max(14, (value / max) * 100)}%` }}
        />
      ))}
    </span>
  );
};

const TrendValue = ({ metric }: { metric: ChangeSummaryMetric }) => {
  const numeric = isNumericValue(metric.value) ? metric.value : undefined;
  const tweened = useTweenedNumber(numeric ?? 0);
  if (numeric === undefined) {
    return (
      <span className="text-right text-[15px] font-semibold leading-none tracking-tight text-foreground tabular-nums">
        {metric.value}
      </span>
    );
  }
  return (
    <span
      className="text-right text-[15px] font-semibold leading-none tracking-tight text-foreground tabular-nums"
      data-slot="change-summary-value"
    >
      {formatNumber(metric, tweened)}
    </span>
  );
};

/** 趋势箭头、百分比与 hover 浮现的基期值 */
const MetricDelta = ({ trend, baselineText }: { trend: TrendInfo; baselineText?: string }) => (
  <span className="flex shrink-0 flex-col items-end gap-0.5">
    <span className="flex items-center gap-1.5">
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex size-[18px] items-center justify-center rounded-full",
          CHANGE_SUMMARY_TONE_CLASS[trend.intent],
        )}
      >
        {DIRECTION_ICON[trend.direction]}
      </span>
      <span
        className={cn(
          "text-xs font-medium leading-none tabular-nums",
          CHANGE_SUMMARY_PCT_CLASS[trend.intent],
        )}
        data-slot="change-summary-delta"
      >
        {trend.percentText}
      </span>
    </span>
    {baselineText && (
      <span
        className="text-[10px] leading-none text-muted-foreground tabular-nums opacity-0 transition-opacity duration-200 group-hover/metric:opacity-100 motion-reduce:transition-none"
        data-slot="change-summary-baseline"
      >
        {baselineText}
      </span>
    )}
  </span>
);

const MetricRow = ({
  metric,
  interactive,
  onSelect,
}: {
  metric: ChangeSummaryMetric;
  interactive: boolean;
  onSelect?: (metric: ChangeSummaryMetric) => void;
}) => {
  const trend = deriveTrend(metric);
  const baselineText =
    trend.baseline !== undefined ? `上期为 ${formatBaseline(metric, trend.baseline)}` : undefined;
  const content = (
    <>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-[13px] font-medium text-foreground">{metric.label}</span>
        {metric.detail && (
          <span className="truncate text-[11px] leading-snug text-muted-foreground">
            {metric.detail}
          </span>
        )}
      </span>
      {metric.sparkline && metric.sparkline.length > 0 && <Sparkline values={metric.sparkline} />}
      {trend.percentText && <MetricDelta trend={trend} baselineText={baselineText} />}
      <TrendValue metric={metric} />
    </>
  );

  const rowClass = cn(
    "group/metric flex w-full items-center gap-3 px-4 py-3 text-left transition-colors",
    interactive && "cursor-pointer hover:bg-accent/55",
  );

  if (interactive) {
    return (
      <button
        type="button"
        data-slot="change-summary-metric"
        onClick={() => onSelect?.(metric)}
        className={cn(rowClass, CHANGE_SUMMARY_FOCUS_RING)}
      >
        {content}
      </button>
    );
  }

  return (
    <div data-slot="change-summary-metric" className={rowClass}>
      {content}
    </div>
  );
};

export const ChangeSummary = ({
  title = "自上次查看以来",
  period,
  metrics,
  footer,
  density = "default",
  onMetricSelect,
  className,
  ...props
}: ChangeSummaryProps) => {
  const landmarkId = useId();
  const label = typeof title === "string" ? title : "变化汇总";
  return (
    <section
      data-slot="change-summary"
      aria-label={`${label} ${landmarkId}`}
      className={cn(changeSummaryVariants({ density }), className)}
      {...props}
    >
      <header className="flex items-center justify-between gap-3 border-b border-solid border-border/60 px-4 py-3 dark:border-white/8">
        <h2 className="m-0 flex min-w-0 items-center gap-2 text-[13px] font-medium tracking-tight text-foreground">
          <ListFilter aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
          <span className="truncate">{title}</span>
        </h2>
        {period && (
          <span className="shrink-0 text-[11px] font-medium text-muted-foreground">{period}</span>
        )}
      </header>
      <ul className="m-0 flex list-none flex-col divide-y divide-border/55 p-0 dark:divide-white/8">
        {metrics.map((metric) => (
          <li key={metric.id} className="m-0 p-0">
            <MetricRow
              metric={metric}
              interactive={Boolean(onMetricSelect)}
              onSelect={onMetricSelect}
            />
          </li>
        ))}
      </ul>
      {footer && (
        <footer className="border-t border-solid border-border/60 px-4 py-2.5 text-[11px] leading-relaxed text-muted-foreground dark:border-white/8">
          {footer}
        </footer>
      )}
    </section>
  );
};
