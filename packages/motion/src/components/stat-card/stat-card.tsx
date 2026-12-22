"use client";

/**
 * StatCard：指标统计卡片。数据由使用者提供（data，可经 adapter 从自有接口数据转换），
 * 支持数值平滑滚动、正向/反向增幅语义、迷你趋势图插槽与加载 / 空 / 错误状态视图。
 */
import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { useReducedMotion } from "motion/react";
import { useId, useMemo } from "react";
import {
  DEFAULT_STAT_CARD_LABELS,
  defaultChangeFormat,
  defaultStatFormat,
  evaluateChangeSentiment,
  isSafeStatHref,
} from "./stat-card.model.js";
import { RollingStatValue, StatSparkline } from "./stat-card.parts.js";
import type {
  ChangeSentiment,
  StatCardBaseProps,
  StatCardData,
  StatCardLabels,
  StatCardProps,
} from "./stat-card.types.js";
import { scChangePill, scRoot } from "./stat-card.variants.js";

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
