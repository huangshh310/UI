// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * StatCard：指标统计卡片。数据由使用者提供（data，可经 adapter 从自有接口数据转换），
 * 支持数值平滑滚动、正向/反向增幅语义、迷你趋势图插槽与加载 / 空 / 错误状态视图。
 */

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
import { animate, motion, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const scRoot = [
  "group/sc @container/sc relative box-border grid grid-cols-1 min-w-0 w-full gap-2 overflow-hidden rounded-xl bg-card p-4 font-sans text-[13px] text-card-foreground antialiased tabular-nums transition-opacity",
  "shadow-[0_0_0_1px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.04)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_2px_8px_rgba(0,0,0,0.4)]",
  "data-[surface=classic]:rounded-2xl data-[surface=classic]:shadow-[0_0_0_1px_var(--ui-border),0_3px_10px_rgba(0,0,0,0.07)]",
  "data-[selected=false]:opacity-55",
].join(" ");

export const scChangePill = [
  "inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-xs font-medium tabular-nums",
  "group-data-[surface=classic]/sc:bg-transparent group-data-[surface=classic]/sc:px-0",
].join(" ");
export type StatCardSurface = "clean" | "classic";

export type StatCardLayout = "stacked" | "inline";

export type ChangeSentiment = "positive" | "negative" | "neutral";

export interface StatSparklinePoint {
  label: string;
  value: number;
}

export interface StatSparklineProps extends Omit<ComponentProps<"figure">, "children"> {
  data: readonly StatSparklinePoint[];
  variant?: "area" | "bar";
  color?: string;
  formatValue?: (value: number) => string;
  activeIndex?: number;
  defaultActiveIndex?: number;
  onActiveIndexChange?: (index: number) => void;
  ariaLabel?: string;
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换 */
export interface StatCardData {
  value: number | string;
  change?: number;
  changeLabel?: string;
  series?: readonly StatSparklinePoint[];
}

/** 组件内部生成的全部文案 */
export interface StatCardLabels extends DataStateLabels {
  /** 内置迷你趋势图的默认无障碍名称 */
  sparkline: string;
}

export interface StatCardBaseProps
  extends Omit<ComponentProps<"article">, "onClick" | "title" | "children">, DataStatusProps {
  /** 指标标题，在加载、空、错误态下保持可见 */
  label: ReactNode;
  /** 覆盖数值格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖涨跌幅格式化 */
  formatChange?: (change: number) => string;
  /** 是否越低越优（如延迟、错误率） */
  lowerIsBetter?: boolean;
  /** 标题前置图标 */
  icon?: ReactNode;
  /** 自定义趋势图插槽；省略且 data.series 有值时自动渲染 StatSparkline */
  chart?: ReactNode;
  /** 内置 StatSparkline 的图表类型 */
  sparklineVariant?: "area" | "bar";
  /** 内置 StatSparkline 的主题色 */
  sparklineColor?: string;
  /** 内容区排版布局 */
  layout?: StatCardLayout;
  /** 卡片底部补充区 */
  footer?: ReactNode;
  /** 卡片外链地址（仅允许相对路径与 http/https 协议） */
  href?: string;
  /** 点击卡片时触发，回调当前数据模型；未提供且无 href 时不渲染点击层 */
  onClick?: (data: StatCardData) => void;
  /** 标题栏右侧动作插槽 */
  action?: ReactNode;
  /** 选中高亮状态 */
  selected?: boolean;
  /** 视觉表面 */
  surface?: StatCardSurface;
  /** 覆盖组件内部文案与状态文案 */
  labels?: Partial<StatCardLabels>;
}

export type StatCardProps<TSource = StatCardData> = StatCardBaseProps &
  DataSourceProps<StatCardData, TSource>;
export const DEFAULT_STAT_CARD_LABELS: StatCardLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  sparkline: "趋势迷你图",
};

export function defaultStatFormat(n: number): string {
  const abs = Math.abs(n);
  if (abs >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(2)}B`;
  if (abs >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (abs >= 10_000) return `${(n / 1000).toFixed(1)}k`;
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(n);
}

export function defaultChangeFormat(n: number): string {
  const abs = Math.abs(n);
  if (abs === 0) return "0%";
  return `${abs.toFixed(1)}%`;
}

export function evaluateChangeSentiment(change: number, lowerIsBetter: boolean): ChangeSentiment {
  if (change === 0) return "neutral";
  const good = lowerIsBetter ? change < 0 : change > 0;
  return good ? "positive" : "negative";
}

export function isSafeStatHref(href?: string): boolean {
  if (!href) return false;
  if (href.startsWith("/") || href.startsWith("#")) return true;
  try {
    const parsed = new URL(href);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}
interface RollingStatValueProps {
  value: number | string;
  formatValue: (value: number) => string;
  reducedMotion: boolean;
  className?: string;
}

/** 直接写入文本节点避免动画期间每帧 setState */
function RollingStatValue({ value, formatValue, reducedMotion, className }: RollingStatValueProps) {
  const ref = useRef<HTMLParagraphElement>(null);
  const isNumeric = typeof value === "number";
  const prevRef = useRef<number | null>(isNumeric ? value : null);
  const formatted = isNumeric ? formatValue(value) : String(value);

  useEffect(() => {
    const node = ref.current;
    if (!isNumeric || !node) return;
    const from = prevRef.current ?? value;
    prevRef.current = value;
    if (reducedMotion || Math.abs(from - value) < 1e-6) {
      node.textContent = formatValue(value);
      return;
    }
    const ctrl = animate(from, value, {
      duration: 0.48,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        if (ref.current) ref.current.textContent = formatValue(latest);
      },
    });
    return () => ctrl.stop();
  }, [value, isNumeric, formatValue, reducedMotion]);

  return (
    <p ref={ref} data-slot="stat-card-value" className={className}>
      {formatted}
    </p>
  );
}

function buildAreaPaths(data: readonly StatSparklinePoint[], w: number, h: number) {
  if (data.length === 0) return { line: "", area: "", coords: [] as { x: number; y: number }[] };
  const vals = data.map((d) => d.value);
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const span = Math.max(1e-6, max - min);
  const coords = data.map((d, i) => ({
    x: data.length === 1 ? w / 2 : (i / (data.length - 1)) * w,
    y: 5 + (1 - (d.value - min) / span) * (h - 10),
  }));
  const line = coords
    .map((c, i) => `${i === 0 ? "M" : "L"}${c.x.toFixed(1)},${c.y.toFixed(1)}`)
    .join(" ");
  return { line, area: `${line} L${w},${h} L0,${h} Z`, coords };
}

interface SparklineSeriesProps {
  data: readonly StatSparklinePoint[];
  color: string;
  activeIdx: number;
  reducedMotion: boolean;
  onHover: (idx: number) => void;
}

const BarSparkline = ({ data, color, activeIdx, reducedMotion, onHover }: SparklineSeriesProps) => {
  const max = Math.max(1e-6, ...data.map((d) => d.value));
  const dense = data.length > 12;
  return (
    <div className={cn("flex h-10 w-full items-end", dense ? "gap-[2px]" : "gap-1")}>
      {data.map((pt, idx) => (
        <motion.span
          key={`${data.length}-${pt.label}-${idx}`}
          initial={reducedMotion ? false : { scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={
            reducedMotion
              ? { duration: 0 }
              : { duration: 0.45, delay: Math.min(0.35, idx * 0.015), ease: [0.22, 1, 0.36, 1] }
          }
          onMouseEnter={() => onHover(idx)}
          style={{
            height: `${Math.max(14, (pt.value / max) * 100)}%`,
            backgroundColor: color,
            transformOrigin: "bottom",
            opacity: activeIdx >= 0 && activeIdx !== idx ? 0.32 : 1,
          }}
          className={cn("flex-1 transition-opacity", dense ? "rounded-[1.5px]" : "rounded-[3px]")}
        />
      ))}
    </div>
  );
};

interface AreaPathsProps {
  area: string;
  line: string;
  color: string;
  gradId: string;
  animKey: string;
  reducedMotion: boolean;
}

const AreaSparklinePaths = ({
  area,
  line,
  color,
  gradId,
  animKey,
  reducedMotion,
}: AreaPathsProps) => (
  <>
    {area && (
      <motion.path
        key={`area-${animKey}`}
        d={area}
        fill={`url(#${gradId})`}
        initial={reducedMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={reducedMotion ? { duration: 0 } : { duration: 0.45 }}
      />
    )}
    {line && (
      <motion.path
        key={`line-${animKey}`}
        d={line}
        fill="none"
        stroke={color}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reducedMotion ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={reducedMotion ? { duration: 0 } : { duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      />
    )}
  </>
);

interface HoverOverlayProps {
  coords: { x: number; y: number }[];
  dot?: { x: number; y: number };
  color: string;
  hitW: number;
  onHover: (idx: number) => void;
}

const AreaSparklineHoverOverlay = ({ coords, dot, color, hitW, onHover }: HoverOverlayProps) => (
  <>
    {dot && (
      <g>
        <line
          x1={dot.x}
          y1={0}
          x2={dot.x}
          y2={40}
          stroke={color}
          strokeOpacity="0.35"
          strokeDasharray="2 2"
        />
        <circle
          cx={dot.x}
          cy={dot.y}
          r="3.5"
          fill={color}
          stroke="var(--ui-card)"
          strokeWidth="1.5"
        />
      </g>
    )}
    {coords.map((c, idx) => (
      <rect
        key={idx}
        x={c.x - hitW / 2}
        y={0}
        width={hitW}
        height={40}
        fill="transparent"
        onMouseEnter={() => onHover(idx)}
      />
    ))}
  </>
);

const AreaSparklineSvg = ({
  data,
  color,
  activeIdx,
  gradId,
  reducedMotion,
  onHover,
}: SparklineSeriesProps & { gradId: string }) => {
  const { line, area, coords } = useMemo(() => buildAreaPaths(data, 200, 40), [data]);
  const dot = activeIdx >= 0 ? coords[activeIdx] : undefined;
  const hitW = coords.length > 0 ? 200 / coords.length : 200;
  return (
    <svg
      viewBox="0 0 200 40"
      preserveAspectRatio="none"
      className="block h-10 w-full overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.18" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <AreaSparklinePaths
        area={area}
        line={line}
        color={color}
        gradId={gradId}
        animKey={`${data.length}-${data[0]?.value}`}
        reducedMotion={reducedMotion}
      />
      <AreaSparklineHoverOverlay
        coords={coords}
        dot={dot}
        color={color}
        hitW={hitW}
        onHover={onHover}
      />
    </svg>
  );
};

function resolveSparklineIdx(activeIndex: number | undefined, innerIdx: number, len: number) {
  const idx = activeIndex ?? innerIdx;
  return idx >= 0 && len > 0 ? Math.min(len - 1, idx) : -1;
}

export function StatSparkline({
  data,
  variant = "area",
  color = "var(--ui-trail)",
  formatValue = defaultStatFormat,
  activeIndex,
  defaultActiveIndex = -1,
  onActiveIndexChange,
  ariaLabel = "趋势迷你图",
  className,
  ...rest
}: StatSparklineProps) {
  const gradId = `sc-grad-${useId()}`;
  const reducedMotion = Boolean(useReducedMotion());
  const [innerIdx, setInnerIdx] = useState(defaultActiveIndex);
  const clampedIdx = resolveSparklineIdx(activeIndex, innerIdx, data.length);
  const active = clampedIdx >= 0 ? data[clampedIdx] : undefined;
  const setHover = (next: number) => {
    if (activeIndex === undefined) setInnerIdx(next);
    onActiveIndexChange?.(next);
  };
  const shared = { data, color, activeIdx: clampedIdx, reducedMotion, onHover: setHover };

  return (
    <figure
      {...rest}
      data-slot="stat-sparkline"
      aria-label={rest["aria-label"] ?? ariaLabel}
      className={cn("relative m-0 w-full", className)}
    >
      <div onMouseLeave={() => setHover(-1)}>
        {variant === "bar" ? (
          <BarSparkline {...shared} />
        ) : (
          <AreaSparklineSvg {...shared} gradId={gradId} />
        )}
      </div>
      {active && (
        <figcaption
          data-slot="stat-sparkline-tooltip"
          className="pointer-events-none absolute -top-6 right-0 z-10 rounded-md bg-foreground px-1.5 py-0.5 text-[11px] font-medium text-background shadow-sm"
        >
          {formatValue(active.value)} · {active.label}
        </figcaption>
      )}
    </figure>
  );
}
const SENTIMENT_CLASSES: Record<ChangeSentiment, string> = {
  positive: "bg-success/14 text-success dark:bg-success/18",
  negative: "bg-destructive/12 text-destructive",
  neutral: "bg-muted text-muted-foreground",
};

function stripStatCardProps<TSource>(props: StatCardProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    label: _label,
    formatValue: _formatValue,
    formatChange: _formatChange,
    lowerIsBetter: _lowerIsBetter,
    icon: _icon,
    chart: _chart,
    sparklineVariant: _sparklineVariant,
    sparklineColor: _sparklineColor,
    layout: _layout,
    footer: _footer,
    href: _href,
    onClick: _onClick,
    action: _action,
    selected: _selected,
    surface: _surface,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

const ChangeRow = ({
  change,
  formatChange,
  changeLabel,
  lowerIsBetter,
}: {
  change?: number;
  formatChange: (change: number) => string;
  changeLabel?: string;
  lowerIsBetter: boolean;
}) => {
  if (change === undefined && !changeLabel) return null;
  const sentiment =
    change !== undefined ? evaluateChangeSentiment(change, lowerIsBetter) : "neutral";
  const arrow = change && change !== 0 ? (change > 0 ? "▲ " : "▼ ") : "";

  return (
    <div data-slot="stat-card-trend" className="flex flex-wrap items-center gap-1.5">
      {change !== undefined && (
        <span
          data-slot="stat-card-change"
          data-sentiment={sentiment}
          className={cn(scChangePill, SENTIMENT_CLASSES[sentiment])}
        >
          {arrow}
          {formatChange(change)}
        </span>
      )}
      {changeLabel && <span className="text-xs text-muted-foreground">{changeLabel}</span>}
    </div>
  );
};

interface StatCardBodyProps {
  props: StatCardBaseProps;
  data: StatCardData;
  labels: StatCardLabels;
  reducedMotion: boolean;
}

const StatCardBody = ({ props, data, labels, reducedMotion }: StatCardBodyProps) => {
  const isInline = props.layout === "inline";
  const formatValue = props.formatValue ?? defaultStatFormat;
  const chartNode =
    props.chart ??
    (data.series && data.series.length > 0 ? (
      <StatSparkline
        data={data.series}
        variant={props.sparklineVariant ?? "area"}
        color={props.sparklineColor}
        formatValue={formatValue}
        ariaLabel={labels.sparkline}
      />
    ) : null);

  return (
    <div
      data-slot="stat-card-body"
      className={cn(
        "grid min-w-0 gap-3",
        isInline ? "grid-cols-[minmax(0,1fr)_7.5rem] items-end" : "grid-cols-1",
      )}
    >
      <div className="grid min-w-0 gap-1.5">
        <RollingStatValue
          value={data.value}
          formatValue={formatValue}
          reducedMotion={reducedMotion}
          className="m-0 truncate text-2xl leading-none font-semibold tracking-tight text-foreground group-data-[surface=classic]/sc:text-[28px]"
        />
        <ChangeRow
          change={data.change}
          formatChange={props.formatChange ?? defaultChangeFormat}
          changeLabel={data.changeLabel}
          lowerIsBetter={props.lowerIsBetter ?? false}
        />
      </div>
      {chartNode && (
        <div data-slot="stat-card-chart" className="min-w-0">
          {chartNode}
        </div>
      )}
    </div>
  );
};

const StatHitOverlay = ({
  titleId,
  label,
  href,
  data,
  onClick,
}: {
  titleId: string;
  label: StatCardBaseProps["label"];
  href?: string;
  data?: StatCardData;
  onClick?: (data: StatCardData) => void;
}) => {
  if (!data) return null;
  if (href) {
    return (
      <a
        href={href}
        aria-labelledby={titleId}
        className="absolute inset-0 rounded-[inherit] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
      >
        <span className="sr-only">{label}</span>
      </a>
    );
  }
  if (onClick) {
    return (
      <button
        type="button"
        aria-labelledby={titleId}
        onClick={() => onClick(data)}
        className="absolute inset-0 cursor-pointer rounded-[inherit] border-0 bg-transparent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
      />
    );
  }
  return null;
};

const StatCardHeader = ({
  titleId,
  icon,
  label,
  action,
}: {
  titleId: string;
  icon?: StatCardBaseProps["icon"];
  label: StatCardBaseProps["label"];
  action?: StatCardBaseProps["action"];
}) => (
  <div data-slot="stat-card-header" className="flex items-center justify-between gap-2">
    <div className="flex min-w-0 items-center gap-1.5 text-muted-foreground">
      {icon && (
        <span
          className="inline-flex size-4 shrink-0 items-center justify-center"
          aria-hidden="true"
        >
          {icon}
        </span>
      )}
      <p id={titleId} className="m-0 truncate text-xs font-medium">
        {label}
      </p>
    </div>
    {action && <div className="relative z-10 shrink-0">{action}</div>}
  </div>
);

const StatCardRegion = ({
  props,
  status,
  settled,
  labels,
  reducedMotion,
}: {
  props: StatCardBaseProps;
  status: DataStatus;
  settled?: StatCardData;
  labels: StatCardLabels;
  reducedMotion: boolean;
}) => (
  <DataState
    status={status}
    error={props.error}
    onRetry={props.onRetry}
    loadingState={props.loadingState}
    emptyState={props.emptyState}
    errorState={props.errorState}
    labels={labels}
    skeletonRows={3}
    className="min-h-24 p-2"
  >
    {settled && (
      <StatCardBody props={props} data={settled} labels={labels} reducedMotion={reducedMotion} />
    )}
  </DataState>
);

const StatCardFooter = ({ footer }: { footer?: StatCardBaseProps["footer"] }) =>
  footer ? (
    <div
      data-slot="stat-card-footer"
      className="border-t border-border/70 pt-2 text-xs text-muted-foreground"
    >
      {footer}
    </div>
  ) : null;

export function StatCard<TSource = StatCardData>(props: StatCardProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, data === undefined);
  const reducedMotion = Boolean(useReducedMotion());
  const titleId = useId();
  const labels = useMemo(() => ({ ...DEFAULT_STAT_CARD_LABELS, ...props.labels }), [props.labels]);
  const safeHref = isSafeStatHref(props.href) ? props.href : undefined;
  const settled = status === "success" ? data : undefined;
  const clickable = Boolean(settled && (safeHref || props.onClick));

  return (
    <article
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      data-slot="stat-card"
      data-surface={props.surface ?? "clean"}
      data-status={status}
      data-selected={props.selected === undefined ? undefined : String(props.selected)}
      className={cn(scRoot, clickable && "cursor-pointer hover:bg-muted/20", props.className)}
      {...stripStatCardProps(props)}
    >
      <StatCardHeader
        titleId={titleId}
        icon={props.icon}
        label={props.label}
        action={props.action}
      />
      <StatCardRegion
        props={props}
        status={status}
        settled={settled}
        labels={labels}
        reducedMotion={reducedMotion}
      />
      <StatCardFooter footer={props.footer} />
      <StatHitOverlay
        titleId={titleId}
        label={props.label}
        href={safeHref}
        data={settled}
        onClick={props.onClick}
      />
    </article>
  );
}
