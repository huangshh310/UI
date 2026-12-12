// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * ChangeSummary：一卡一行的指标变化列表，回答「相较上次发生了什么」。
 * 每行包含指标名、按好坏着色的趋势箭头与百分比、大号 tabular-nums 当前值；
 * 数值型 value 在变化时做 tween 滚动动画，hover 行浮现基期值，可挂迷你走势。
 */

import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { ArrowDownRight, ArrowUpRight, ListFilter, Minus } from "lucide-react";
import { type ComponentProps, type ReactNode, useEffect, useId, useState } from "react";

export const changeSummaryVariants = cva(
  "w-full rounded-2xl border border-solid border-border/75 bg-card font-sans text-foreground shadow-sm dark:border-white/10",
  {
    variants: {
      density: {
        default: "",
        compact: "",
      },
    },
    defaultVariants: {
      density: "default",
    },
  },
);

/** 趋势着色：按好坏语义而非方向；背景柔和的圆形箭头托底 */
export const CHANGE_SUMMARY_TONE_CLASS: Record<ChangeSummaryIntent, string> = {
  positive: "bg-emerald-500/12 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-200",
  negative: "bg-rose-500/12 text-rose-800 dark:bg-rose-500/15 dark:text-rose-200",
  neutral: "bg-muted text-muted-foreground",
};

/** 百分比文字颜色（与箭头托底同色系，无背景） */
export const CHANGE_SUMMARY_PCT_CLASS: Record<ChangeSummaryIntent, string> = {
  positive: "text-emerald-700 dark:text-emerald-300",
  negative: "text-rose-700 dark:text-rose-300",
  neutral: "text-muted-foreground",
};

/** 走势柱使用的中性色，避免与语义色争夺注意力 */
export const CHANGE_SUMMARY_SPARK_CLASS =
  "bg-foreground/18 group-hover/metric:bg-foreground/28 dark:bg-foreground/22 dark:group-hover/metric:bg-foreground/32";

export const CHANGE_SUMMARY_FOCUS_RING =
  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
/** 指标相对上一周期的方向 */
export type ChangeSummaryDirection = "up" | "down" | "flat";

/** 指标变化的好坏语义，决定趋势着色（按好坏而非方向着色） */
export type ChangeSummaryIntent = "positive" | "negative" | "neutral";

/** 该指标哪个方向算「好」：如活跃用户上升为好（up）、延迟下降为好（down） */
export type ChangeSummaryGoodWhen = "up" | "down";

/** 单个指标行 */
export interface ChangeSummaryMetric {
  /** 稳定标识 */
  id: string;
  /** 指标名称 */
  label: string;
  /**
   * 当前周期值。数值时自动做 tween 滚动动画、按 format/unit 格式化，
   * 并与 previousValue 一起推导变化百分比与方向；ReactNode 时原样渲染。
   */
  value: ReactNode;
  /** 上一周期基期值（数值）；提供后 hover 行显示「上期为 …」并自动推导趋势 */
  previousValue?: number;
  /** 单位后缀，例如 "%"、"ms"；仅对数值 value 生效 */
  unit?: string;
  /** 自定义格式化（数值 value），缺省为紧凑千分位 */
  format?: (value: number) => string;
  /** 该指标哪个方向算好；与推导出的方向共同决定红绿着色 */
  goodWhen?: ChangeSummaryGoodWhen;
  /** 显式变化文案，例如 "+12.4%"；提供时优先于自动推导的百分比 */
  change?: string;
  /** 显式变化方向；提供时优先于自动推导 */
  direction?: ChangeSummaryDirection;
  /** 显式好坏语义；提供时优先于 goodWhen 推导 */
  intent?: ChangeSummaryIntent;
  /** 补充说明，例如「较上周」 */
  detail?: string;
  /** 迷你走势数据；缺省时不渲染走势 */
  sparkline?: number[];
}

export interface ChangeSummaryProps extends Omit<ComponentProps<"section">, "title"> {
  /** 标题，默认「自上次查看以来」 */
  title?: ReactNode;
  /** 标题右侧的时间范围小字，例如「近 7 天」 */
  period?: ReactNode;
  /** 指标行 */
  metrics: ChangeSummaryMetric[];
  /** 卡片底部说明 */
  footer?: ReactNode;
  /** 紧凑密度，默认 default */
  density?: "default" | "compact";
  /** 点击某个指标行时触发；提供后整行变为可聚焦按钮 */
  onMetricSelect?: (metric: ChangeSummaryMetric) => void;
}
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
