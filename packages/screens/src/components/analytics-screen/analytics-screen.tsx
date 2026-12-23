"use client";

import { cn } from "@matt-ui/utils";
import { useCallback, useMemo } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import {
  DEFAULT_ANALYTICS_LABELS,
  filterAndSortAnalyticsProducts,
  isAnalyticsDataEmpty,
  stripAnalyticsProps,
  useAnalyticsControlledState,
} from "./analytics-screen.a-model.js";
import { AnalyticsHeader, AnalyticsKpiGrid } from "./analytics-screen.b-header.js";
import { AnalyticsChannelsBreakdown } from "./analytics-screen.c-channels.js";
import { AnalyticsProductsTable } from "./analytics-screen.d-products.js";
import { AnalyticsWeeklyTrendChart } from "./analytics-screen.e-trend.js";
import type {
  AnalyticsChannelItem,
  AnalyticsProductItem,
  AnalyticsProductSortKey,
  AnalyticsScreenData,
  AnalyticsScreenLabels,
  AnalyticsScreenProps,
  AnalyticsSortDirection,
} from "./analytics-screen.types.js";
import { analyticsRootVariants, analyticsScrollClass } from "./analytics-screen.variants.js";

const EMPTY_ANALYTICS_DATA: AnalyticsScreenData = {
  kpis: [],
  channels: [],
  breakdown: [],
  products: [],
  weeklyTrend: [],
};

const useAnalyticsSortState = <TSource,>(props: AnalyticsScreenProps<TSource>) => {
  const [sortKey, setSortKey] = useAnalyticsControlledState<AnalyticsProductSortKey>(
    props.sortKey,
    props.defaultSortKey ?? "revenue",
  );
  const [sortDirection, setSortDirection] = useAnalyticsControlledState<AnalyticsSortDirection>(
    props.sortDirection,
    props.defaultSortDirection ?? "desc",
  );
  const handleSort = useCallback(
    (nextKey: AnalyticsProductSortKey) => {
      const nextDir: AnalyticsSortDirection =
        sortKey === nextKey && sortDirection === "desc" ? "asc" : "desc";
      setSortKey(nextKey);
      setSortDirection(nextDir);
      props.onSortChange?.(nextKey, nextDir);
    },
    [props, setSortDirection, setSortKey, sortDirection, sortKey],
  );
  return { sortKey, sortDirection, handleSort };
};

const useAnalyticsSelections = <TSource,>(
  props: AnalyticsScreenProps<TSource>,
  model: AnalyticsScreenData,
) => {
  const periods = useMemo(() => model.periods ?? [], [model.periods]);
  const [selectedPeriod, setSelectedPeriod] = useAnalyticsControlledState<string>(
    props.period,
    props.defaultPeriod ?? model.defaultPeriod ?? periods[0]?.id ?? "30d",
    props.onPeriodChange,
  );
  const [selectedChannelId, setSelectedChannelId] = useAnalyticsControlledState<string | null>(
    props.selectedChannelId,
    props.defaultSelectedChannelId ?? null,
  );
  const [selectedProductId, setSelectedProductId] = useAnalyticsControlledState<string>(
    props.selectedProductId,
    props.defaultSelectedProductId ?? "",
  );
  const handleToggleChannel = useCallback(
    (channel: AnalyticsChannelItem) => {
      const nextChannel = selectedChannelId === channel.id ? null : channel;
      setSelectedChannelId(nextChannel ? nextChannel.id : null);
      props.onSelectChannel?.(nextChannel);
    },
    [props, selectedChannelId, setSelectedChannelId],
  );
  const handleClearChannel = useCallback(() => {
    setSelectedChannelId(null);
    props.onSelectChannel?.(null);
  }, [props, setSelectedChannelId]);
  const handleSelectProduct = useCallback(
    (product: AnalyticsProductItem) => {
      setSelectedProductId(product.id);
      props.onSelectProduct?.(product);
    },
    [props, setSelectedProductId],
  );

  return {
    periods,
    selectedPeriod,
    setSelectedPeriod,
    selectedChannelId,
    selectedProductId,
    handleToggleChannel,
    handleClearChannel,
    handleSelectProduct,
  };
};

const useAnalyticsState = <TSource,>(props: AnalyticsScreenProps<TSource>) => {
  const adapted = useAdaptedData<AnalyticsScreenData, TSource>(props);
  const model = useMemo<AnalyticsScreenData>(() => adapted ?? EMPTY_ANALYTICS_DATA, [adapted]);
  const labels = useMemo<AnalyticsScreenLabels>(
    () => ({ ...DEFAULT_ANALYTICS_LABELS, ...props.labels }),
    [props.labels],
  );
  const selections = useAnalyticsSelections(props, model);
  const sort = useAnalyticsSortState(props);
  const handleExportReport = useCallback(() => {
    props.onExportReport?.({
      period: selections.selectedPeriod,
      channelId: selections.selectedChannelId,
    });
  }, [props, selections.selectedChannelId, selections.selectedPeriod]);
  const visibleProducts = useMemo(
    () =>
      filterAndSortAnalyticsProducts(
        model.products,
        selections.selectedChannelId,
        sort.sortKey,
        sort.sortDirection,
      ),
    [model.products, selections.selectedChannelId, sort.sortDirection, sort.sortKey],
  );
  const activeChannelName = useMemo(
    () => model.channels.find((item) => item.id === selections.selectedChannelId)?.name ?? null,
    [model.channels, selections.selectedChannelId],
  );

  return {
    model,
    labels,
    ...selections,
    ...sort,
    activeChannelName,
    visibleProducts,
    handleExportReport,
    resolvedStatus: resolveDataStatus(props.status, isAnalyticsDataEmpty(adapted)),
  };
};

const AnalyticsPrimaryRow = <TSource,>({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useAnalyticsState<TSource>>;
  formatValue?: (val: number) => string;
}) => {
  const hasTrend = state.model.weeklyTrend.length > 0;
  return (
    <div
      className={
        hasTrend
          ? "grid grid-cols-1 gap-4 @[960px]:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]"
          : "grid grid-cols-1 gap-4"
      }
    >
      {hasTrend && (
        <AnalyticsWeeklyTrendChart
          series={state.model.weeklyTrend}
          labels={state.labels}
          formatValue={formatValue}
        />
      )}
      <AnalyticsProductsTable
        products={state.visibleProducts}
        activeChannelName={state.activeChannelName}
        selectedProductId={state.selectedProductId}
        sortKey={state.sortKey}
        sortDirection={state.sortDirection}
        labels={state.labels}
        formatValue={formatValue}
        onSort={state.handleSort}
        onSelectProduct={state.handleSelectProduct}
        onClearChannel={state.handleClearChannel}
      />
    </div>
  );
};

const AnalyticsContentSections = <TSource,>({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useAnalyticsState<TSource>>;
  formatValue?: (val: number) => string;
}) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className={analyticsScrollClass}
  >
    <AnalyticsKpiGrid
      kpis={state.model.kpis}
      sectionLabel={state.labels.kpiSectionLabel}
      formatValue={formatValue}
    />
    <AnalyticsPrimaryRow state={state} formatValue={formatValue} />
    <AnalyticsChannelsBreakdown
      channels={state.model.channels}
      breakdown={state.model.breakdown}
      selectedChannelId={state.selectedChannelId}
      labels={state.labels}
      formatValue={formatValue}
      onToggleChannel={state.handleToggleChannel}
      onClearChannel={state.handleClearChannel}
    />
  </div>
);

const AnalyticsBody = <TSource,>({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useAnalyticsState<TSource>>;
  formatValue?: (val: number) => string;
}) => (
  <div className="flex min-h-0 flex-1 flex-col">
    <AnalyticsHeader
      title={state.model.title}
      subtitle={state.model.subtitle}
      periods={state.periods}
      selectedPeriod={state.selectedPeriod}
      labels={state.labels}
      onPeriodChange={state.setSelectedPeriod}
      onExportReport={state.handleExportReport}
    />
    <AnalyticsContentSections state={state} formatValue={formatValue} />
  </div>
);

export const AnalyticsScreen = <TSource = AnalyticsScreenData,>(
  props: AnalyticsScreenProps<TSource>,
) => {
  const state = useAnalyticsState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripAnalyticsProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="analytics-screen"
      className={cn(analyticsRootVariants({ inShell }), !inShell && props.className)}
      style={inShell ? undefined : props.style}
    >
      <DataState
        status={state.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={state.labels}
        className="flex min-h-0 flex-1 flex-col"
      >
        <AnalyticsBody state={state} formatValue={props.formatValue} />
      </DataState>
    </div>
  );

  if (!props.shell) return screenNode;
  return (
    <AppShell
      {...domProps}
      frame={props.shell}
      data={props.shellData}
      header={false}
      showWorkspace={false}
      className={props.className}
      style={props.style}
    >
      {screenNode}
    </AppShell>
  );
};
