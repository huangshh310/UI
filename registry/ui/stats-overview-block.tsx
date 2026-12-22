// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * StatsOverviewBlock：多维度业务 KPI 指标概览区块。数据由使用者提供（data，可经 adapter 转换），
 * 组件负责渲染 NumberFlow 滚动数字、面积微图、周期切换与加载 / 空 / 错误状态。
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
import { NumberFlow } from "@/components/ui/number-flow";
import { cn } from "@/lib/utils";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { type ComponentProps, type ReactNode, useId, useMemo, useState } from "react";

export const STATS_GRID_CLASS: Record<StatsOverviewColumns, string> = {
  2: "grid-cols-1 @md:grid-cols-2",
  4: "grid-cols-1 @md:grid-cols-2 @3xl:grid-cols-4",
};

/**
 * bento 变体通过外层 bg-border + gap-px + overflow-hidden 形成 1px 发丝内分割线，
 * 无论 1/2/4 列都能保持无缝对齐，不产生多余外边或双倍边框。
 */
export const STATS_WRAPPER_CLASS: Record<StatsOverviewVariant, string> = {
  cards: "gap-3.5",
  bento:
    "gap-px overflow-hidden rounded-xl border border-solid border-border bg-border shadow-xs dark:border-border/80 dark:bg-border/80",
  minimal: "gap-3",
};

export const STATS_CARD_CLASS: Record<StatsOverviewVariant, string> = {
  cards:
    "rounded-xl border border-solid border-border bg-card shadow-xs transition-[border-color,box-shadow] duration-(--ui-duration-fast) hover:border-foreground/20",
  bento: "bg-card transition-colors duration-(--ui-duration-fast) hover:bg-muted/40",
  minimal:
    "rounded-xl border border-solid border-transparent bg-muted/55 transition-colors duration-(--ui-duration-fast) hover:border-border hover:bg-muted/80",
};

export const STATS_TREND_BADGE_CLASS: Record<StatsMetricTone, string> = {
  positive: "border-success/25 bg-success/10 text-success",
  warning: "border-warning/25 bg-warning/10 text-warning",
  negative: "border-destructive/25 bg-destructive/10 text-destructive",
};

export const STATS_SPARK_TONE_CLASS: Record<StatsMetricTone, string> = {
  positive: "text-success",
  warning: "text-warning",
  negative: "text-destructive",
};

export const STATS_BAR_TONE_CLASS: Record<StatsMetricTone, string> = {
  positive: "bg-signal/85 dark:bg-signal",
  warning: "bg-warning/85 dark:bg-warning",
  negative: "bg-destructive/85 dark:bg-destructive",
};
export type StatsOverviewVariant = "cards" | "bento" | "minimal";

export type StatsOverviewColumns = 2 | 4;

export type StatsMetricTone = "positive" | "warning" | "negative";

export type StatsMetricDirection = "up" | "down";

export interface StatsPeriodOption {
  id: string;
  label: string;
  compareLabel?: string;
}

export interface StatsOverviewItem {
  id: string;
  label: string;
  value: number;
  prefix?: string;
  suffix?: string;
  /** 趋势变化文本，如 "+14.2%" 或 "-5ms" */
  delta?: string;
  tone?: StatsMetricTone;
  direction?: StatsMetricDirection;
  /** 目标达成百分比（0~100）；省略时不渲染进度条 */
  goalPct?: number;
  /** 目标进度条左侧说明 */
  goalLabel?: string;
  /** 对比周期说明；省略时使用 data.compareLabel 或当前周期的 compareLabel */
  compareLabel?: string;
  /** 趋势微图数值序列（自动绘制平滑曲线）或自定义 SVG path */
  sparkline?: readonly number[] | string;
  /** 卡片右上角自定义图标 */
  icon?: ReactNode;
}

/** 组件数据模型：由使用者提供，或经 adapter 从自有接口数据转换 */
export interface StatsOverviewData {
  metrics: readonly StatsOverviewItem[];
  /** 统一的周期对比说明；单条指标未指定 compareLabel 时回退至此 */
  compareLabel?: string;
}

/** 组件内部生成的全部文案 */
export interface StatsOverviewBlockLabels extends DataStateLabels {
  defaultTitle: string;
  periodGroup: string;
  defaultCompare: string;
}

export interface StatsOverviewBlockBaseProps
  extends Omit<ComponentProps<"article">, "children" | "title">, DataStatusProps {
  /** 区块主标题 */
  title?: ReactNode;
  /** 区块副标题说明 */
  description?: ReactNode;
  /** 统计周期选项，提供时渲染周期切换组 */
  periods?: readonly StatsPeriodOption[];
  /** 受控的当前周期 */
  period?: string;
  /** 非受控的初始周期 */
  defaultPeriod?: string;
  /** 切换周期时的回调 */
  onPeriodChange?: (period: string) => void;
  /** 视觉呈现变体 */
  variant?: StatsOverviewVariant;
  /** 桌面端网格列数 */
  columns?: StatsOverviewColumns;
  /** 是否启用紧凑密度并隐藏底部目标进度区 */
  compact?: boolean;
  /** 覆盖主指标数值的格式化展示 */
  formatValue?: (value: number, item: StatsOverviewItem) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<StatsOverviewBlockLabels>;
  /** 点击指标卡片时触发；未提供时卡片不可点击 */
  onMetricSelect?: (item: StatsOverviewItem) => void;
}

export type StatsOverviewBlockProps<TSource = StatsOverviewData> = StatsOverviewBlockBaseProps &
  DataSourceProps<StatsOverviewData, TSource>;
const SPARK_WIDTH = 120;
const SPARK_HEIGHT = 32;
const SPARK_PAD_Y = 4;

export const DEFAULT_STATS_OVERVIEW_LABELS: StatsOverviewBlockLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无指标数据",
  defaultTitle: "数据概览",
  periodGroup: "统计周期",
  defaultCompare: "较上期",
};

export function clampGoalPct(value: number | undefined): number {
  if (value === undefined || !Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, value));
}

function pointsToSmoothPath(coords: readonly { x: number; y: number }[]): string {
  const first = coords[0];
  if (!first) return "";
  const segs = [`M${first.x.toFixed(1)} ${first.y.toFixed(1)}`];
  for (let i = 1; i < coords.length; i += 1) {
    const prev = coords[i - 1]!;
    const curr = coords[i]!;
    const midX = ((prev.x + curr.x) / 2).toFixed(1);
    segs.push(
      `C${midX} ${prev.y.toFixed(1)}, ${midX} ${curr.y.toFixed(1)}, ${curr.x.toFixed(1)} ${curr.y.toFixed(1)}`,
    );
  }
  return segs.join(" ");
}

/** 将数值序列转换为适配 viewBox="0 0 120 32" 的平滑贝塞尔路径 */
export function buildSparklinePath(sparkline: readonly number[] | string | undefined): string {
  if (!sparkline) return "";
  if (typeof sparkline === "string") return sparkline.trim();
  const valid = sparkline.filter((n) => Number.isFinite(n));
  if (valid.length === 0) return "";
  if (valid.length === 1) return `M0 ${SPARK_HEIGHT / 2} L${SPARK_WIDTH} ${SPARK_HEIGHT / 2}`;

  const min = Math.min(...valid);
  const max = Math.max(...valid);
  const range = max - min || 1;
  const usableH = SPARK_HEIGHT - SPARK_PAD_Y * 2;
  const stepX = SPARK_WIDTH / (valid.length - 1);

  const coords = valid.map((val, idx) => ({
    x: idx * stepX,
    y: SPARK_PAD_Y + (1 - (val - min) / range) * usableH,
  }));
  return pointsToSmoothPath(coords);
}
/** 全宽平滑面积微图，配合 non-scaling-stroke 保证任意列宽下零溢出且线条匀称 */
const AreaSparkline = ({ path, tone }: { path: string; tone: StatsMetricTone }) => {
  const gradId = useId();
  if (!path) return null;
  const areaPath = `${path} L120 32 L0 32 Z`;
  return (
    <div data-slot="stats-metric-sparkline" className="w-full overflow-hidden">
      <svg
        aria-hidden="true"
        viewBox="0 0 120 32"
        preserveAspectRatio="none"
        className={cn("block h-8 w-full overflow-hidden", STATS_SPARK_TONE_CLASS[tone])}
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0.18" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={areaPath} fill={`url(#${gradId})`} />
        <path
          d={path}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  );
};

const PeriodSwitcher = ({
  periods,
  period,
  groupLabel,
  onSelect,
}: {
  periods: readonly StatsPeriodOption[];
  period: string;
  groupLabel: string;
  onSelect: (next: string) => void;
}) => {
  if (periods.length === 0) return null;
  return (
    <fieldset
      data-slot="stats-overview-periods"
      aria-label={groupLabel}
      className="m-0 inline-flex h-8 items-center gap-0.5 rounded-lg border border-solid border-border bg-muted/70 p-0.5"
    >
      {periods.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          aria-pressed={period === id}
          onClick={() => onSelect(id)}
          className={cn(
            "inline-flex h-full cursor-pointer items-center justify-center rounded-md border-0 px-2.5 font-sans text-xs font-medium whitespace-nowrap transition-[color,background-color,box-shadow] duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
            period === id
              ? "bg-card text-foreground shadow-xs"
              : "bg-transparent text-muted-foreground hover:text-foreground",
          )}
        >
          {label}
        </button>
      ))}
    </fieldset>
  );
};

const MetricValueRow = ({
  item,
  tone,
  formatValue,
}: {
  item: StatsOverviewItem;
  tone: StatsMetricTone;
  formatValue?: (value: number, item: StatsOverviewItem) => string;
}) => {
  const TrendIcon = item.direction === "down" ? ArrowDownRight : ArrowUpRight;
  return (
    <div className="flex min-w-0 flex-col items-start gap-1.5">
      {formatValue ? (
        <span className="text-2xl font-semibold tracking-tight text-foreground tabular-nums">
          {formatValue(item.value, item)}
        </span>
      ) : (
        <NumberFlow
          value={item.value}
          prefix={item.prefix}
          suffix={item.suffix}
          format={{ maximumFractionDigits: 0 }}
          className="text-2xl font-semibold tracking-tight text-foreground tabular-nums"
        />
      )}
      {item.delta && (
        <span
          className={cn(
            "inline-flex shrink-0 items-center gap-0.5 rounded-md border border-solid px-1.5 py-0.5 font-mono text-[11px] leading-tight font-medium tabular-nums",
            STATS_TREND_BADGE_CLASS[tone],
          )}
        >
          <TrendIcon aria-hidden="true" className="size-3" />
          <span>{item.delta}</span>
        </span>
      )}
    </div>
  );
};

const MetricGoalFooter = ({
  item,
  tone,
  compareLabel,
}: {
  item: StatsOverviewItem;
  tone: StatsMetricTone;
  compareLabel: string;
}) => {
  const hasGoal = item.goalPct !== undefined || Boolean(item.goalLabel);
  if (!hasGoal) return null;
  const pct = clampGoalPct(item.goalPct);
  return (
    <div className="flex flex-col gap-1.5 border-t border-solid border-border/70 pt-3">
      {item.goalPct !== undefined && (
        <div className="h-1 w-full overflow-hidden rounded-full bg-muted">
          <div
            className={cn(
              "h-full rounded-full transition-[width] duration-(--ui-duration-normal) motion-reduce:transition-none",
              STATS_BAR_TONE_CLASS[tone],
            )}
            style={{ width: `${pct}%` }}
          />
        </div>
      )}
      <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground tabular-nums">
        <span className="truncate font-mono">{item.goalLabel ?? `${pct}%`}</span>
        <span className="shrink-0">{item.compareLabel ?? compareLabel}</span>
      </div>
    </div>
  );
};

interface MetricCardProps {
  item: StatsOverviewItem;
  compareLabel: string;
  variant: StatsOverviewVariant;
  compact: boolean;
  formatValue?: (value: number, item: StatsOverviewItem) => string;
  onSelect?: (item: StatsOverviewItem) => void;
}

const MetricCard = ({
  item,
  compareLabel,
  variant,
  compact,
  formatValue,
  onSelect,
}: MetricCardProps) => {
  const tone = item.tone ?? "positive";
  const sparkPath = buildSparklinePath(item.sparkline);
  const cardClass = cn(
    "flex min-w-0 flex-col justify-between overflow-hidden text-start",
    compact ? "gap-3 p-4" : "gap-3.5 p-4 @4xl:p-5",
    STATS_CARD_CLASS[variant],
    onSelect &&
      "w-full cursor-pointer appearance-none font-sans focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  );
  const inner = (
    <>
      <div className="flex w-full items-center justify-between gap-2">
        <span className="truncate text-xs font-medium text-muted-foreground">{item.label}</span>
        {item.icon && (
          <span aria-hidden="true" className="shrink-0 text-muted-foreground">
            {item.icon}
          </span>
        )}
      </div>
      <MetricValueRow item={item} tone={tone} formatValue={formatValue} />
      <AreaSparkline path={sparkPath} tone={tone} />
      {!compact && <MetricGoalFooter item={item} tone={tone} compareLabel={compareLabel} />}
    </>
  );

  if (onSelect) {
    return (
      <button
        type="button"
        data-slot="stats-metric-card"
        onClick={() => onSelect(item)}
        className={cardClass}
      >
        {inner}
      </button>
    );
  }

  return (
    <div data-slot="stats-metric-card" className={cardClass}>
      {inner}
    </div>
  );
};
function nativeSectionProps<TSource>(props: StatsOverviewBlockProps<TSource>) {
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
    description: _description,
    periods: _periods,
    period: _period,
    defaultPeriod: _defaultPeriod,
    onPeriodChange: _onPeriodChange,
    variant: _variant,
    columns: _columns,
    compact: _compact,
    formatValue: _formatValue,
    labels: _labels,
    onMetricSelect: _onMetricSelect,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function usePeriodState({
  periods,
  period,
  defaultPeriod,
  onPeriodChange,
}: Pick<StatsOverviewBlockBaseProps, "periods" | "period" | "defaultPeriod" | "onPeriodChange">) {
  const [innerPeriod, setInnerPeriod] = useState(defaultPeriod ?? periods?.[0]?.id ?? "");
  const activePeriod = period ?? innerPeriod;
  const selectPeriod = (next: string) => {
    if (period === undefined) setInnerPeriod(next);
    onPeriodChange?.(next);
  };
  return { activePeriod, selectPeriod };
}

function StatsHeader({
  props,
  titleId,
  labels,
  activePeriod,
  onSelectPeriod,
}: {
  props: StatsOverviewBlockBaseProps;
  titleId: string;
  labels: StatsOverviewBlockLabels;
  activePeriod: string;
  onSelectPeriod: (next: string) => void;
}) {
  return (
    <div
      data-slot="stats-overview-header"
      className="flex flex-wrap items-center justify-between gap-3"
    >
      <div className="min-w-0">
        <p id={titleId} className="m-0 text-base font-semibold tracking-tight text-foreground">
          {props.title ?? labels.defaultTitle}
        </p>
        {props.description && (
          <p className="m-0 mt-0.5 text-xs text-muted-foreground">{props.description}</p>
        )}
      </div>
      {props.periods && props.periods.length > 0 && (
        <PeriodSwitcher
          periods={props.periods}
          period={activePeriod}
          groupLabel={labels.periodGroup}
          onSelect={onSelectPeriod}
        />
      )}
    </div>
  );
}

function StatsMetricsGrid({
  data,
  compareLabel,
  variant,
  columns,
  compact,
  formatValue,
  onMetricSelect,
}: {
  data: StatsOverviewData;
  compareLabel: string;
  variant: StatsOverviewVariant;
  columns: StatsOverviewColumns;
  compact: boolean;
  formatValue: StatsOverviewBlockBaseProps["formatValue"];
  onMetricSelect: StatsOverviewBlockBaseProps["onMetricSelect"];
}) {
  return (
    <div
      data-slot="stats-overview-grid"
      className={cn("grid", STATS_GRID_CLASS[columns], STATS_WRAPPER_CLASS[variant])}
    >
      {data.metrics.map((item) => (
        <MetricCard
          key={item.id}
          item={item}
          compareLabel={compareLabel}
          variant={variant}
          compact={compact}
          formatValue={formatValue}
          onSelect={onMetricSelect}
        />
      ))}
    </div>
  );
}

function resolveCompareLabel(
  adapted: StatsOverviewData | undefined,
  props: StatsOverviewBlockBaseProps,
  activePeriod: string,
  fallback: string,
) {
  if (adapted?.compareLabel) return adapted.compareLabel;
  const periodMatch = props.periods?.find((p) => p.id === activePeriod);
  return periodMatch?.compareLabel ?? fallback;
}

function StatsDataRegion({
  props,
  adapted,
  status,
  labels,
  compareLabel,
  variant,
}: {
  props: StatsOverviewBlockBaseProps;
  adapted: StatsOverviewData | undefined;
  status: ReturnType<typeof resolveDataStatus>;
  labels: StatsOverviewBlockLabels;
  compareLabel: string;
  variant: StatsOverviewVariant;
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
      {adapted && (
        <StatsMetricsGrid
          data={adapted}
          compareLabel={compareLabel}
          variant={variant}
          columns={props.columns ?? 4}
          compact={props.compact ?? false}
          formatValue={props.formatValue}
          onMetricSelect={props.onMetricSelect}
        />
      )}
    </DataState>
  );
}

export function StatsOverviewBlock<TSource = StatsOverviewData>(
  props: StatsOverviewBlockProps<TSource>,
) {
  const adapted = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !adapted || adapted.metrics.length === 0);
  const titleId = useId();
  const labels = useMemo(
    () => ({ ...DEFAULT_STATS_OVERVIEW_LABELS, ...props.labels }),
    [props.labels],
  );
  const { activePeriod, selectPeriod } = usePeriodState(props);
  const variant = props.variant ?? "cards";
  const compareLabel = resolveCompareLabel(adapted, props, activePeriod, labels.defaultCompare);

  return (
    <article
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      data-slot="stats-overview-block"
      data-variant={variant}
      data-status={status}
      className={cn("@container flex w-full flex-col gap-4", props.className)}
      {...nativeSectionProps(props)}
    >
      <StatsHeader
        props={props}
        titleId={titleId}
        labels={labels}
        activePeriod={activePeriod}
        onSelectPeriod={selectPeriod}
      />
      <StatsDataRegion
        props={props}
        adapted={adapted}
        status={status}
        labels={labels}
        compareLabel={compareLabel}
        variant={variant}
      />
    </article>
  );
}
