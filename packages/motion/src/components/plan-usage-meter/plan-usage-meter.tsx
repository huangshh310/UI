"use client";

/**
 * PlanUsageMeter：套餐额度与分类用量仪表卡。数据由使用者提供（data，可经 adapter 从自有接口数据转换），
 * 组件负责渲染周期切换、堆叠分类条、每日趋势、附属限额、加载 / 空 / 错误状态与行动按钮回调。
 */
import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { useReducedMotion } from "motion/react";
import { useId, useMemo, useState } from "react";
import { UsageDailySparkline, UsageLimitsGrid } from "./plan-usage-meter.extras.js";
import { UsageMeterHeader } from "./plan-usage-meter.header.js";
import {
  computeUsageState,
  DEFAULT_PLAN_USAGE_LABELS,
  defaultPalette,
  formatMeterInt,
  formatResetLabel,
  normalizeUsageCategories,
  type MeterView,
} from "./plan-usage-meter.model.js";
import { UsageMeterFooter, UsageStackedMeter } from "./plan-usage-meter.parts.js";
import type {
  PlanUsageData,
  PlanUsageDay,
  PlanUsageMeterBaseProps,
  PlanUsageMeterProps,
} from "./plan-usage-meter.types.js";
import { pumBody, pumRoot } from "./plan-usage-meter.variants.js";

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeArticleProps<TSource>(props: PlanUsageMeterProps<TSource>) {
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
    plan: _plan,
    unit: _unit,
    periods: _periods,
    period: _period,
    defaultPeriod: _defaultPeriod,
    onPeriodChange: _onPeriodChange,
    warnAt: _warnAt,
    surface: _surface,
    size: _size,
    palette: _palette,
    formatValue: _formatValue,
    labels: _labels,
    onUpgrade: _onUpgrade,
    onRefresh: _onRefresh,
    onCategorySelect: _onCategorySelect,
    onDaySelect: _onDaySelect,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function usePeriod({
  periods,
  period,
  defaultPeriod,
  onPeriodChange,
}: Pick<PlanUsageMeterBaseProps, "periods" | "period" | "defaultPeriod" | "onPeriodChange">) {
  const [innerPeriod, setInnerPeriod] = useState(defaultPeriod ?? periods?.[0]?.id ?? "");
  const select = (id: string) => {
    if (period === undefined) setInnerPeriod(id);
    onPeriodChange?.(id);
  };
  return { activePeriod: period ?? innerPeriod, select };
}

function useMeterView({
  labels,
  formatValue,
  unit,
  warnAt,
  surface,
}: PlanUsageMeterBaseProps): MeterView {
  const reducedMotion = Boolean(useReducedMotion());
  const merged = useMemo(() => ({ ...DEFAULT_PLAN_USAGE_LABELS, ...labels }), [labels]);
  return {
    labels: merged,
    format: formatValue ?? formatMeterInt,
    unit: unit ?? "积分",
    warnAt: warnAt ?? 0.8,
    surface: surface ?? "clean",
    reducedMotion,
  };
}

interface MeterContentProps extends Pick<
  PlanUsageMeterBaseProps,
  "onCategorySelect" | "onDaySelect"
> {
  data: PlanUsageData;
  view: MeterView;
  palette: readonly string[];
}

function UsageMeterContent({
  data,
  view,
  palette,
  onCategorySelect,
  onDaySelect,
}: MeterContentProps) {
  const [activeCat, setActiveCat] = useState<string | null>(null);
  const [hoveredDay, setHoveredDay] = useState<PlanUsageDay | null>(null);
  const { items, usedSum, pct } = useMemo(
    () => normalizeUsageCategories(data.categories, data.total, palette),
    [data.categories, data.total, palette],
  );
  const state = computeUsageState(data.total > 0 ? usedSum / data.total : 0, view.warnAt);
  return (
    <>
      <UsageStackedMeter
        items={items}
        usedSum={usedSum}
        total={data.total}
        pct={pct}
        state={state}
        activeCat={activeCat}
        view={view}
        onHoverCat={setActiveCat}
        onSelectCategory={onCategorySelect}
      />
      <UsageDailySparkline
        daily={data.daily}
        hoveredDay={hoveredDay}
        view={view}
        onHoverDay={setHoveredDay}
        onSelectDay={onDaySelect}
      />
      <UsageLimitsGrid limits={data.limits} view={view} />
    </>
  );
}

interface MeterHeaderSectionProps {
  props: PlanUsageMeterBaseProps;
  data: PlanUsageData | undefined;
  status: DataStatus;
  titleId: string;
  view: MeterView;
}

const MeterHeaderSection = ({ props, data, status, titleId, view }: MeterHeaderSectionProps) => {
  const { activePeriod, select } = usePeriod(props);
  const resetInfo = useMemo(
    () => formatResetLabel(data?.resetAt, view.labels),
    [data?.resetAt, view.labels],
  );
  return (
    <UsageMeterHeader
      titleId={titleId}
      title={props.title ?? "套餐用量"}
      plan={props.plan}
      resetInfo={status === "success" ? resetInfo : null}
      periods={props.periods}
      activePeriod={activePeriod}
      layoutId={`pum-pill-${titleId}`}
      refreshing={status === "loading"}
      view={view}
      onSelectPeriod={select}
      onRefresh={props.onRefresh}
    />
  );
};

const MeterDataRegion = ({
  props,
  data,
  status,
  view,
}: Omit<MeterHeaderSectionProps, "titleId">) => (
  <DataState
    status={status}
    error={props.error}
    onRetry={props.onRetry}
    loadingState={props.loadingState}
    emptyState={props.emptyState}
    errorState={props.errorState}
    labels={view.labels}
    skeletonRows={4}
  >
    {data && (
      <UsageMeterContent
        data={data}
        view={view}
        palette={props.palette ?? defaultPalette(view.surface)}
        onCategorySelect={props.onCategorySelect}
        onDaySelect={props.onDaySelect}
      />
    )}
  </DataState>
);

/** 已用合计与用量状态：负值分类不计入 */
function usageSummary(data: PlanUsageData | undefined, warnAt: number) {
  const usedSum = data?.categories.reduce((acc, item) => acc + Math.max(0, item.value), 0) ?? 0;
  const total = data?.total ?? 0;
  return { usedSum, state: computeUsageState(total > 0 ? usedSum / total : 0, warnAt) };
}

export function PlanUsageMeter<TSource = PlanUsageData>(props: PlanUsageMeterProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, data === undefined);
  const view = useMeterView(props);
  const titleId = useId();
  const { usedSum, state } = usageSummary(data, view.warnAt);
  const settled = status === "success" ? data : undefined;

  return (
    <article
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      data-slot="plan-usage-meter"
      data-surface={view.surface}
      data-size={props.size ?? "md"}
      data-status={status}
      data-state={settled && state}
      className={cn(pumRoot, props.className)}
      {...nativeArticleProps(props)}
    >
      <div className={pumBody}>
        <MeterHeaderSection
          props={props}
          data={data}
          status={status}
          titleId={titleId}
          view={view}
        />
        <MeterDataRegion props={props} data={data} status={status} view={view} />
      </div>
      {settled && (
        <UsageMeterFooter
          remaining={Math.max(0, settled.total - usedSum)}
          state={state}
          view={view}
          onUpgrade={props.onUpgrade}
        />
      )}
    </article>
  );
}
