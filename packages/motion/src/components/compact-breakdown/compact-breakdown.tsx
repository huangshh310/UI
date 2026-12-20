"use client";

/**
 * CompactBreakdown：紧凑构成拆解卡片。分项数据由使用者提供（data，可经 adapter 转换），
 * 组件负责渲染周期切换、滚动总计、堆叠条、排名列表、加载 / 空 / 错误状态与分项选择回调。
 */
import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { useReducedMotion } from "motion/react";
import { useMemo, useState, type ReactNode } from "react";
import { DeltaBadge, RollingMetricNumber } from "./compact-breakdown.metric.js";
import {
  buildCompactBreakdownModel,
  type CompactBreakdownModel,
  DEFAULT_COMPACT_BREAKDOWN_LABELS,
  defaultFormatCompactNumber,
  type NormalizedBreakdownItem,
} from "./compact-breakdown.model.js";
import {
  BreakdownRankedList,
  BreakdownStackedBar,
  PeriodSwitch,
} from "./compact-breakdown.parts.js";
import type {
  CompactBreakdownBaseProps,
  CompactBreakdownData,
  CompactBreakdownLabels,
  CompactBreakdownProps,
  CompactBreakdownSurface,
} from "./compact-breakdown.types.js";
import { cbFoot, cbFrame, cbInner, cbRoot } from "./compact-breakdown.variants.js";

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeDivProps<TSource>(props: CompactBreakdownProps<TSource>) {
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
    periods: _periods,
    period: _period,
    defaultPeriod: _defaultPeriod,
    onPeriodChange: _onPeriodChange,
    delta: _delta,
    formatValue: _formatValue,
    footer: _footer,
    surface: _surface,
    labels: _labels,
    onItemSelect: _onItemSelect,
    className: _className,
    ...rest
  } = props;
  return rest;
}

interface BreakdownView {
  labels: CompactBreakdownLabels;
  format: (value: number) => string;
  surface: CompactBreakdownSurface;
  reduced: boolean;
}

interface MetricHeroProps {
  activeItem: NormalizedBreakdownItem | null;
  total: number;
  delta?: number;
  view: BreakdownView;
}

function MetricHero({ activeItem, total, delta, view }: MetricHeroProps) {
  const { labels, format, reduced } = view;
  const srSummary = activeItem
    ? labels.itemSummary(activeItem.label, format(activeItem.value), activeItem.share)
    : labels.totalSummary(labels.total, format(total), delta);

  return (
    <div className="mt-3.5" data-slot="compact-breakdown-metric">
      <span className="sr-only">{srSummary}</span>
      <div className="flex items-center gap-2">
        <RollingMetricNumber
          className="text-2xl leading-8 font-semibold tracking-tight tabular-nums text-card-foreground group-data-[surface=classic]/cb:text-[26px]"
          format={format}
          reduced={reduced}
          value={activeItem ? activeItem.value : total}
        />
        {!activeItem && delta !== undefined ? <DeltaBadge delta={delta} reduced={reduced} /> : null}
      </div>
      <div
        aria-hidden="true"
        className="mt-0.5 flex h-4 items-center gap-1.5 text-xs text-muted-foreground"
      >
        {activeItem ? (
          <>
            <span
              className="inline-block size-2 shrink-0 rounded-[2px]"
              style={{ backgroundColor: activeItem.color }}
            />
            <span className="truncate">
              {activeItem.label} · {activeItem.share}%
            </span>
          </>
        ) : (
          <span>{labels.total}</span>
        )}
      </div>
    </div>
  );
}

function resolveFooter(
  rawFooter: ReactNode | null | undefined,
  largest: NormalizedBreakdownItem | null,
  labels: CompactBreakdownLabels,
) {
  if (rawFooter !== undefined) return rawFooter;
  if (!largest) return null;
  return (
    <span>
      {labels.largest}
      <strong className="font-semibold text-card-foreground">{largest.label}</strong>
    </span>
  );
}

function CompactHeader({ props, view }: { props: CompactBreakdownBaseProps; view: BreakdownView }) {
  const { periods, period, defaultPeriod, onPeriodChange } = props;
  const [innerPeriod, setInnerPeriod] = useState(defaultPeriod ?? periods?.[0]?.id ?? "");
  const select = (next: string) => {
    if (period === undefined) setInnerPeriod(next);
    onPeriodChange?.(next);
  };
  return (
    <div className="flex items-center justify-between gap-3" data-slot="compact-breakdown-header">
      <p className="m-0 truncate text-[15px] leading-6 font-semibold tracking-tight text-card-foreground group-data-[surface=classic]/cb:text-[13.5px]">
        {props.title ?? "占比分布"}
      </p>
      {periods && periods.length > 0 ? (
        <PeriodSwitch
          activeId={period ?? innerPeriod}
          legend={view.labels.periodGroup}
          onSelect={select}
          periods={periods}
          reduced={view.reduced}
          surface={view.surface}
        />
      ) : null}
    </div>
  );
}

interface BreakdownContentProps {
  model: CompactBreakdownModel;
  props: CompactBreakdownBaseProps;
  view: BreakdownView;
}

function BreakdownContent({ model, props, view }: BreakdownContentProps) {
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const activeItem = activeKey ? (model.barItems.find((i) => i.key === activeKey) ?? null) : null;
  return (
    <>
      <MetricHero activeItem={activeItem} delta={props.delta} total={model.total} view={view} />
      <BreakdownStackedBar
        activeKey={activeKey}
        items={model.barItems}
        onHover={setActiveKey}
        reduced={view.reduced}
        surface={view.surface}
      />
      <BreakdownRankedList
        activeKey={activeKey}
        format={view.format}
        items={model.rankedItems}
        onHover={setActiveKey}
        onSelect={props.onItemSelect}
        reduced={view.reduced}
      />
    </>
  );
}

function useBreakdownView(props: CompactBreakdownBaseProps): BreakdownView {
  const reduced = Boolean(useReducedMotion());
  const labels = useMemo(
    () => ({ ...DEFAULT_COMPACT_BREAKDOWN_LABELS, ...props.labels }),
    [props.labels],
  );
  return {
    labels,
    format: props.formatValue ?? defaultFormatCompactNumber,
    surface: props.surface ?? "clean",
    reduced,
  };
}

const EMPTY_DATA: CompactBreakdownData = [];

export function CompactBreakdown<TSource = CompactBreakdownData>(
  props: CompactBreakdownProps<TSource>,
) {
  const data = useAdaptedData(props);
  const status: DataStatus = resolveDataStatus(props.status, !data || data.length === 0);
  const view = useBreakdownView(props);
  const model = useMemo(
    () => buildCompactBreakdownModel(data ?? EMPTY_DATA, view.surface),
    [data, view.surface],
  );
  const footerContent =
    status === "success" ? resolveFooter(props.footer, model.largest, view.labels) : null;
  return (
    <div
      {...nativeDivProps(props)}
      aria-busy={status === "loading" || undefined}
      className={cn(cbRoot, props.className)}
      data-slot="compact-breakdown"
      data-status={status}
      data-surface={view.surface}
    >
      <div className={cbFrame}>
        <div className={cbInner}>
          <CompactHeader props={props} view={view} />
          <DataState
            className="mt-3"
            emptyState={props.emptyState}
            error={props.error}
            errorState={props.errorState}
            labels={view.labels}
            loadingState={props.loadingState}
            onRetry={props.onRetry}
            status={status}
          >
            <BreakdownContent model={model} props={props} view={view} />
          </DataState>
        </div>
        {footerContent !== null ? (
          <div className={cbFoot} data-slot="compact-breakdown-footer">
            {footerContent}
          </div>
        ) : null}
      </div>
    </div>
  );
}
