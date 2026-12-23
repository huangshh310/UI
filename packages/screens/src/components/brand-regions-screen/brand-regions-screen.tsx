"use client";

import { cn } from "@matt-ui/utils";
import { useCallback, useMemo } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import {
  computeBrandRegionsSummary,
  DEFAULT_BRAND_REGIONS_LABELS,
  isBrandRegionsDataEmpty,
  resolveBrandMetricLabel,
  sortBrandRegionsByMetric,
  stripBrandRegionsProps,
  useBrandRegionsControlledState,
} from "./brand-regions-screen.a-model.js";
import { BrandRegionsHeader, BrandRegionsSummaryStrip } from "./brand-regions-screen.b-header.js";
import { BrandRegionsMapPanel } from "./brand-regions-screen.c-map.js";
import { BrandRegionsLeaderboard } from "./brand-regions-screen.d-ranking.js";
import type {
  BrandRegionItem,
  BrandRegionMetric,
  BrandRegionsScreenData,
  BrandRegionsScreenLabels,
  BrandRegionsScreenProps,
} from "./brand-regions-screen.types.js";
import {
  brandRegionsRootVariants,
  brandRegionsScrollClass,
} from "./brand-regions-screen.variants.js";

const useBrandRegionsControls = <TSource,>(
  props: BrandRegionsScreenProps<TSource>,
  model: BrandRegionsScreenData,
) => {
  const ranges = useMemo(() => model.ranges ?? [], [model.ranges]);
  const [metric, setMetric] = useBrandRegionsControlledState<BrandRegionMetric>(
    props.metric,
    props.defaultMetric ?? "visibility",
    props.onMetricChange,
  );
  const [selectedRange, setSelectedRange] = useBrandRegionsControlledState<string>(
    props.range,
    props.defaultRange ?? model.defaultRange ?? ranges[0]?.id ?? "30d",
    props.onRangeChange,
  );
  const sortedRegions = useMemo(
    () => sortBrandRegionsByMetric(model.regions, metric),
    [metric, model.regions],
  );
  const [selectedRegionId, setSelectedRegionId] = useBrandRegionsControlledState<string>(
    props.selectedRegionId,
    props.defaultSelectedRegionId ?? sortedRegions[0]?.id ?? "",
  );

  return {
    ranges,
    metric,
    setMetric,
    selectedRange,
    setSelectedRange,
    sortedRegions,
    selectedRegionId,
    setSelectedRegionId,
  };
};

const useBrandRegionsState = <TSource,>(props: BrandRegionsScreenProps<TSource>) => {
  const adapted = useAdaptedData<BrandRegionsScreenData, TSource>(props);
  const model = useMemo<BrandRegionsScreenData>(() => adapted ?? { regions: [] }, [adapted]);
  const labels = useMemo<BrandRegionsScreenLabels>(
    () => ({ ...DEFAULT_BRAND_REGIONS_LABELS, ...props.labels }),
    [props.labels],
  );
  const controls = useBrandRegionsControls(props, model);
  const selectedRegion = useMemo(
    () =>
      controls.sortedRegions.find((item) => item.id === controls.selectedRegionId) ??
      controls.sortedRegions[0] ??
      null,
    [controls.selectedRegionId, controls.sortedRegions],
  );
  const handleSelectRegion = useCallback(
    (region: BrandRegionItem) => {
      controls.setSelectedRegionId(region.id);
      props.onSelectRegion?.(region);
    },
    [controls, props],
  );
  const summary = useMemo(
    () => computeBrandRegionsSummary(controls.sortedRegions, controls.metric),
    [controls.metric, controls.sortedRegions],
  );

  return {
    model,
    labels,
    ...controls,
    metricLabel: resolveBrandMetricLabel(controls.metric, labels),
    selectedRegion,
    handleSelectRegion,
    summary,
    resolvedStatus: resolveDataStatus(props.status, isBrandRegionsDataEmpty(adapted)),
  };
};

const BrandRegionsContentGrid = <TSource,>({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useBrandRegionsState<TSource>>;
  formatValue?: (val: number) => string;
}) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className={brandRegionsScrollClass}
  >
    <BrandRegionsSummaryStrip
      average={state.summary.average}
      leader={state.summary.leader}
      count={state.summary.count}
      metric={state.metric}
      metricLabel={state.metricLabel}
      labels={state.labels}
      formatValue={formatValue}
    />
    <div className="grid grid-cols-1 gap-4 @[900px]:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <BrandRegionsMapPanel
        regions={state.model.regions}
        metric={state.metric}
        metricLabel={state.metricLabel}
        selectedRegion={state.selectedRegion}
        labels={state.labels}
        formatValue={formatValue}
        onSelectRegion={state.handleSelectRegion}
      />
      <BrandRegionsLeaderboard
        regions={state.sortedRegions}
        metric={state.metric}
        metricLabel={state.metricLabel}
        selectedRegionId={state.selectedRegion?.id ?? ""}
        labels={state.labels}
        formatValue={formatValue}
        onSelectRegion={state.handleSelectRegion}
      />
    </div>
  </div>
);

const BrandRegionsBody = <TSource,>({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useBrandRegionsState<TSource>>;
  formatValue?: (val: number) => string;
}) => (
  <div className="flex min-h-0 flex-1 flex-col">
    <BrandRegionsHeader
      title={state.model.title}
      subtitle={state.model.subtitle}
      brandName={state.model.brandName}
      metric={state.metric}
      ranges={state.ranges}
      selectedRange={state.selectedRange}
      labels={state.labels}
      onMetricChange={state.setMetric}
      onRangeChange={state.setSelectedRange}
    />
    <BrandRegionsContentGrid state={state} formatValue={formatValue} />
  </div>
);

export const BrandRegionsScreen = <TSource = BrandRegionsScreenData,>(
  props: BrandRegionsScreenProps<TSource>,
) => {
  const state = useBrandRegionsState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripBrandRegionsProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="brand-regions-screen"
      className={cn(brandRegionsRootVariants({ inShell }), !inShell && props.className)}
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
        <BrandRegionsBody state={state} formatValue={props.formatValue} />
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
