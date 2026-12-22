// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * ChangeSummary：一卡一行的指标变化列表，回答「相较上次发生了什么」。
 * 指标数据由使用者提供（data，可经 adapter 从自有接口数据转换）；标题栏在加载 / 空 / 错误态保持可见，
 * 每行包含指标名、按好坏着色的趋势箭头与百分比、大号 tabular-nums 当前值，数值变化时做 tween 滚动。
 */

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
import { ArrowDownRight, ArrowUpRight, ListFilter, Minus } from "lucide-react";
import { type ComponentProps, type ReactNode, useEffect, useId, useMemo, useState } from "react";

/** 根节点：group/summary 让指标行按 data-density 调整行高 */
export const CHANGE_SUMMARY_ROOT_CLASS =
  "group/summary w-full rounded-2xl border border-solid border-border/75 bg-card font-sans text-foreground shadow-sm dark:border-white/10";

/** 趋势着色：按好坏语义而非方向；背景柔和的圆形箭头托底 */
export const CHANGE_SUMMARY_TONE_CLASS: Record<ChangeSummaryIntent, string> = {
  positive: "bg-success/12 text-success",
  negative: "bg-destructive/12 text-destructive",
  neutral: "bg-muted text-muted-foreground",
};

/** 百分比文字颜色（与箭头托底同色系，无背景） */
export const CHANGE_SUMMARY_PCT_CLASS: Record<ChangeSummaryIntent, string> = {
  positive: "text-success",
  negative: "text-destructive",
  neutral: "text-muted-foreground",
};

/** 走势柱使用的中性色，避免与语义色争夺注意力 */
export const CHANGE_SUMMARY_SPARK_CLASS =
  "bg-foreground/18 group-hover/metric:bg-foreground/28 dark:bg-foreground/22 dark:group-hover/metric:bg-foreground/32";

export const CHANGE_SUMMARY_FOCUS_RING =
  "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
/** 指标相对上一周期的方向 */
export type ChangeSummaryDirection = "up" | "down" | "flat";

/** 指标变化的好坏语义，决定趋势着色（按好坏而非方向着色） */
export type ChangeSummaryIntent = "positive" | "negative" | "neutral";

/** 该指标哪个方向算「好」：如活跃用户上升为好（up）、延迟下降为好（down） */
export type ChangeSummaryGoodWhen = "up" | "down";

/** 密度：compact 收紧行高 */
export type ChangeSummaryDensity = "default" | "compact";

/** 单个指标行：组件数据模型的列表条目 */
export interface ChangeSummaryItem {
  /** 稳定标识 */
  id: string;
  /** 指标名称 */
  label: string;
  /**
   * 当前周期值。数值时自动做 tween 滚动动画、按 format/unit 格式化，
   * 并与 previousValue 一起推导变化百分比与方向；ReactNode 时原样渲染。
   */
  value: ReactNode;
  /** 上一周期基期值（数值）；提供后 hover 行显示基期值并自动推导趋势 */
  previousValue?: number;
  /** 单位后缀，例如 "%"、"ms"；仅对数值 value 生效 */
  unit?: string;
  /** 该指标专用的格式化（数值 value）；优先于组件级 formatValue */
  format?: (value: number) => string;
  /** 该指标哪个方向算好；与推导出的方向共同决定着色 */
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

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface ChangeSummaryLabels extends DataStateLabels {
  /** 未传 title 时的默认标题 */
  title: string;
  /** 基期值提示，value 为已格式化的基期值 */
  baseline: (value: string) => string;
}

export interface ChangeSummaryBaseProps
  extends Omit<ComponentProps<"article">, "title" | "children">, DataStatusProps {
  /** 标题，默认取 labels.title */
  title?: ReactNode;
  /** 标题右侧的时间范围小字，例如「近 7 天」 */
  period?: ReactNode;
  /** 卡片底部说明 */
  footer?: ReactNode;
  /** 密度，默认 default */
  density?: ChangeSummaryDensity;
  /** 覆盖数值与基期值格式化；单项 format 优先 */
  formatValue?: (value: number, item: ChangeSummaryItem) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<ChangeSummaryLabels>;
  /** 点击某个指标行时触发；提供后整行变为可聚焦按钮 */
  onMetricSelect?: (item: ChangeSummaryItem) => void;
}

export type ChangeSummaryProps<TSource = ChangeSummaryItem[]> = ChangeSummaryBaseProps &
  DataSourceProps<ChangeSummaryItem[], TSource>;
export const DEFAULT_CHANGE_SUMMARY_LABELS: ChangeSummaryLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无指标变化",
  title: "自上次查看以来",
  baseline: (value) => `上期为 ${value}`,
};

type ChangeSummaryFormat = (value: number, item: ChangeSummaryItem) => string;

/** 默认紧凑格式：万以上用紧凑记数，按运行环境地区分组 */
const formatCompact: ChangeSummaryFormat = (value) =>
  new Intl.NumberFormat(undefined, {
    notation: Math.abs(value) >= 10000 ? "compact" : "standard",
    maximumFractionDigits: Math.abs(value) >= 10000 ? 1 : Number.isInteger(value) ? 0 : 1,
  }).format(value);

/** 默认基期格式：全精度千分位，hover 时让用户读到确切数字 */
const formatPrecise: ChangeSummaryFormat = (value) =>
  new Intl.NumberFormat(undefined, {
    maximumFractionDigits: Number.isInteger(value) ? 0 : 2,
  }).format(value);

const withUnit = (item: ChangeSummaryItem, text: string) =>
  item.unit ? `${text}${item.unit}` : text;

/** 单项 format 优先，其次组件级 formatValue，最后默认格式 */
const formatItemValue = (
  item: ChangeSummaryItem,
  value: number,
  formatValue: ChangeSummaryFormat | undefined,
  fallback: ChangeSummaryFormat,
): string => {
  if (item.format) return withUnit(item, item.format(value));
  return withUnit(item, (formatValue ?? fallback)(value, item));
};

const isNumericValue = (value: ReactNode): value is number =>
  typeof value === "number" && Number.isFinite(value);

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
  item: ChangeSummaryItem,
  direction: ChangeSummaryDirection,
): ChangeSummaryIntent => {
  if (item.intent) return item.intent;
  if (direction === "flat" || !item.goodWhen) return "neutral";
  return direction === item.goodWhen ? "positive" : "negative";
};

/** 由 value/previousValue 推导方向、好坏与百分比；显式字段优先 */
const deriveTrend = (item: ChangeSummaryItem): TrendInfo => {
  const value = isNumericValue(item.value) ? item.value : undefined;
  const previous = item.previousValue;
  const shift =
    value !== undefined && previous !== undefined
      ? deriveShift(value, previous)
      : { direction: "flat" as const, percentText: undefined };
  const direction = item.direction ?? shift.direction;
  return {
    direction,
    intent: deriveIntent(item, direction),
    percentText: item.change ?? shift.percentText,
    baseline: previous,
  };
};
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

interface MetricRowProps {
  item: ChangeSummaryItem;
  labels: ChangeSummaryLabels;
  formatValue?: ChangeSummaryFormat;
  onSelect?: (item: ChangeSummaryItem) => void;
}

const MetricRow = ({ item, labels, formatValue, onSelect }: MetricRowProps) => {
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
/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeSectionProps<TSource>(props: ChangeSummaryProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    period: _period,
    footer: _footer,
    density: _density,
    formatValue: _formatValue,
    labels: _labels,
    onMetricSelect: _onMetricSelect,
    className: _className,
    ...rest
  } = props;
  return rest;
}

interface SummaryHeaderProps {
  titleId: string;
  title: ReactNode;
  period: ReactNode;
}

const SummaryHeader = ({ titleId, title, period }: SummaryHeaderProps) => (
  <header
    data-slot="change-summary-header"
    className="flex items-center justify-between gap-3 border-b border-solid border-border/60 px-4 py-3 dark:border-white/8"
  >
    <h2
      id={titleId}
      className="m-0 flex min-w-0 items-center gap-2 text-[13px] font-medium tracking-tight text-foreground"
    >
      <ListFilter aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
      <span className="truncate">{title}</span>
    </h2>
    {period && (
      <span
        data-slot="change-summary-period"
        className="shrink-0 text-[11px] font-medium text-muted-foreground"
      >
        {period}
      </span>
    )}
  </header>
);

interface MetricListProps extends Pick<ChangeSummaryBaseProps, "formatValue" | "onMetricSelect"> {
  items: ChangeSummaryItem[] | undefined;
  labels: ChangeSummaryLabels;
}

const MetricList = ({ items, labels, formatValue, onMetricSelect }: MetricListProps) => (
  <ul
    data-slot="change-summary-list"
    className="m-0 flex list-none flex-col divide-y divide-border/55 p-0 dark:divide-white/8"
  >
    {items?.map((item) => (
      <li key={item.id} className="m-0 p-0">
        <MetricRow
          item={item}
          labels={labels}
          formatValue={formatValue}
          onSelect={onMetricSelect}
        />
      </li>
    ))}
  </ul>
);

export const ChangeSummary = <TSource = ChangeSummaryItem[],>(
  props: ChangeSummaryProps<TSource>,
) => {
  const titleId = useId();
  const items = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !items?.length);
  const labels = useMemo(
    () => ({ ...DEFAULT_CHANGE_SUMMARY_LABELS, ...props.labels }),
    [props.labels],
  );

  return (
    <article
      data-slot="change-summary"
      data-density={props.density ?? "default"}
      data-status={status}
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      className={cn(CHANGE_SUMMARY_ROOT_CLASS, props.className)}
      {...nativeSectionProps(props)}
    >
      <SummaryHeader titleId={titleId} title={props.title ?? labels.title} period={props.period} />
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
      >
        <MetricList
          items={items}
          labels={labels}
          formatValue={props.formatValue}
          onMetricSelect={props.onMetricSelect}
        />
      </DataState>
      {props.footer && (
        <footer
          data-slot="change-summary-footer"
          className="border-t border-solid border-border/60 px-4 py-2.5 text-[11px] leading-relaxed text-muted-foreground dark:border-white/8"
        >
          {props.footer}
        </footer>
      )}
    </article>
  );
};
