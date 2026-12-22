"use client";

/**
 * ChangeSummary 子部件：数值 tween、迷你走势、趋势徽标与指标行。
 */
import { cn } from "@matt-ui/utils";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import {
  deriveTrend,
  formatCompact,
  formatItemValue,
  formatPrecise,
  isNumericValue,
  type ChangeSummaryFormat,
  type TrendInfo,
} from "./change-summary.model.js";
import type {
  ChangeSummaryDirection,
  ChangeSummaryItem,
  ChangeSummaryLabels,
} from "./change-summary.types.js";
import {
  CHANGE_SUMMARY_FOCUS_RING,
  CHANGE_SUMMARY_PCT_CLASS,
  CHANGE_SUMMARY_SPARK_CLASS,
  CHANGE_SUMMARY_TONE_CLASS,
} from "./change-summary.variants.js";

const TWEEN_MS = 640;

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** 数值 tween：值变化时从上一个目标值平滑滚动到新值；reduced-motion 直接跳变 */
const useTweenedNumber = (target: number): number => {
  const [display, setDisplay] = useState(target);
  const [anim, setAnim] = useState<{ from: number; target: number } | null>(null);
  const reduced = prefersReducedMotion();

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

const VALUE_CLASS =
  "text-right text-[15px] font-semibold leading-none tracking-tight text-foreground tabular-nums";

const TrendValue = ({
  item,
  formatValue,
}: {
  item: ChangeSummaryItem;
  formatValue?: ChangeSummaryFormat;
}) => {
  const numeric = isNumericValue(item.value) ? item.value : undefined;
  const tweened = useTweenedNumber(numeric ?? 0);
  return (
    <span className={VALUE_CLASS} data-slot="change-summary-value">
      {numeric === undefined
        ? item.value
        : formatItemValue(item, tweened, formatValue, formatCompact)}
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
        data-intent={trend.intent}
      >
        {trend.percentText}
      </span>
    </span>
    {baselineText && (
      <span
        className="text-[10px] leading-none text-muted-foreground tabular-nums opacity-0 transition-opacity duration-(--ui-duration-normal) group-hover/metric:opacity-100 group-focus-visible/metric:opacity-100 motion-reduce:transition-none"
        data-slot="change-summary-baseline"
      >
        {baselineText}
      </span>
    )}
  </span>
);

export interface MetricRowProps {
  item: ChangeSummaryItem;
  labels: ChangeSummaryLabels;
  formatValue?: ChangeSummaryFormat;
  onSelect?: (item: ChangeSummaryItem) => void;
}

export const MetricRow = ({ item, labels, formatValue, onSelect }: MetricRowProps) => {
  const trend = deriveTrend(item);
  const baselineText =
    trend.baseline !== undefined
      ? labels.baseline(formatItemValue(item, trend.baseline, formatValue, formatPrecise))
      : undefined;
  const content = (
    <>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-[13px] font-medium text-foreground">{item.label}</span>
        {item.detail && (
          <span className="truncate text-[11px] leading-snug text-muted-foreground">
            {item.detail}
          </span>
        )}
      </span>
      {item.sparkline && item.sparkline.length > 0 && <Sparkline values={item.sparkline} />}
      {trend.percentText && <MetricDelta trend={trend} baselineText={baselineText} />}
      <TrendValue item={item} formatValue={formatValue} />
    </>
  );

  const rowClass = cn(
    "group/metric flex w-full items-center gap-3 px-4 py-3 text-left transition-colors group-data-[density=compact]/summary:py-2",
    onSelect && "cursor-pointer hover:bg-accent/55",
  );

  if (onSelect) {
    return (
      <button
        type="button"
        data-slot="change-summary-metric"
        onClick={() => onSelect(item)}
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
