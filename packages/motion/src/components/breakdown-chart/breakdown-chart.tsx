"use client";

import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { useReducedMotion } from "motion/react";
import { useId, useMemo, type ReactNode } from "react";
import {
  type BreakdownView,
  DEFAULT_BREAKDOWN_CHART_LABELS,
  formatBreakdownNum,
  type SliceRowData,
} from "./breakdown-chart.model.js";
import { DimensionPicker } from "./breakdown-chart.picker.js";
import { BreakdownPlot } from "./breakdown-chart.plot.js";
import {
  EMPTY_BREAKDOWN_DATA,
  isBreakdownEmpty,
  stripChartProps,
  useBreakdownComputed,
  useBreakdownState,
} from "./breakdown-chart.state.js";
import { BreakdownLegendFooter, BreakdownLinkedTable } from "./breakdown-chart.table.js";
import type {
  BreakdownChartBaseProps,
  BreakdownChartData,
  BreakdownChartProps,
  BreakdownSliceSelection,
} from "./breakdown-chart.types.js";
import { bcFrame, bcInner, bcRoot } from "./breakdown-chart.variants.js";

function ChartHeaderBar({
  titleId,
  title,
  grandTotal,
  unit,
  showTotal,
  view,
}: {
  titleId: string;
  title: ReactNode;
  grandTotal: number;
  unit?: string;
  showTotal: boolean;
  view: BreakdownView;
}) {
  const classic = view.surface === "classic";
  return (
    <div
      data-slot="breakdown-header"
      className={cn(
        "flex items-baseline justify-between gap-2",
        classic ? "px-2.5 pt-1 pb-2" : "px-4 pt-4 pb-1",
      )}
    >
      <p
        id={titleId}
        className="m-0 text-[15px] leading-6 font-semibold tracking-tight text-card-foreground"
      >
        {title}
      </p>
      {showTotal ? (
        <div className="flex items-baseline gap-1.5 tabular-nums">
          <strong className="text-sm font-semibold text-card-foreground">
            {view.formatValue(grandTotal)}
          </strong>
          {unit ? <span className="text-xs text-muted-foreground">{unit}</span> : null}
        </div>
      ) : null}
    </div>
  );
}

function PickerToolbar({
  dataset,
  state,
  view,
}: {
  dataset: BreakdownChartData;
  state: ReturnType<typeof useBreakdownState>;
  view: BreakdownView;
}) {
  const measureOpts = dataset.measures.map((m) => ({ value: m.key, label: m.label }));
  const sliceOpts = dataset.dimensions.map((d) => ({ value: d.key, label: d.label }));
  const segmentOpts = [
    { value: "none", label: view.labels.none },
    ...dataset.dimensions
      .filter((d) => d.key !== state.sliceKey)
      .map((d) => ({ value: d.key, label: d.label })),
  ];

  return (
    <div
      data-slot="breakdown-toolbar"
      className="grid grid-cols-1 gap-2.5 px-4 pt-2.5 pb-1 @min-[24rem]/bc:grid-cols-3"
    >
      <DimensionPicker
        label={view.labels.measure}
        labels={view.labels}
        onChange={state.changeMeasure}
        options={measureOpts}
        value={state.measureKey}
      />
      <DimensionPicker
        label={view.labels.slice}
        labels={view.labels}
        onChange={state.changeSlice}
        options={sliceOpts}
        value={state.sliceKey}
      />
      <DimensionPicker
        label={view.labels.segment}
        labels={view.labels}
        onChange={state.changeSegment}
        options={segmentOpts}
        value={state.segmentKey}
      />
    </div>
  );
}

function BreakdownChartBody({
  dataset,
  state,
  computed,
  view,
  onSliceSelect,
}: {
  dataset: BreakdownChartData;
  state: ReturnType<typeof useBreakdownState>;
  computed: ReturnType<typeof useBreakdownComputed>;
  view: BreakdownView;
  onSliceSelect?: (selection: BreakdownSliceSelection) => void;
}) {
  const { measure, sliceDim, data } = computed;
  const handleSelectRow = onSliceSelect
    ? (row: SliceRowData) =>
        onSliceSelect({
          sliceKey: sliceDim?.key ?? state.sliceKey,
          value: row.slice.value,
          label: row.slice.label,
          total: row.visibleTotal,
        })
    : undefined;
  return (
    <>
      <PickerToolbar dataset={dataset} state={state} view={view} />
      <BreakdownPlot
        activeSlice={state.activeSlice}
        maxVisible={data.maxVisible}
        onHoverSlice={state.setActiveSlice}
        onSelectRow={handleSelectRow}
        rows={data.rows}
        unit={measure?.unit ?? ""}
        view={view}
      />
      <BreakdownLinkedTable
        activeSlice={state.activeSlice}
        hiddenSegments={state.hiddenSegments}
        measureLabel={measure?.label ?? view.labels.measureFallback}
        onHoverSlice={state.setActiveSlice}
        rows={data.rows}
        segVals={data.segVals}
        sliceLabel={sliceDim?.label ?? view.labels.sliceFallback}
        view={view}
      />
    </>
  );
}

function useBreakdownView(raw: BreakdownChartBaseProps): BreakdownView {
  const reduced = Boolean(useReducedMotion());
  const surface = raw.surface ?? "clean";
  const labels = useMemo(
    () => ({ ...DEFAULT_BREAKDOWN_CHART_LABELS, ...raw.labels }),
    [raw.labels],
  );
  return { surface, reduced, labels, formatValue: raw.formatValue ?? formatBreakdownNum };
}

interface BreakdownFrameProps {
  raw: BreakdownChartBaseProps;
  dataset: BreakdownChartData;
  status: DataStatus;
  titleId: string;
  view: BreakdownView;
  state: ReturnType<typeof useBreakdownState>;
  computed: ReturnType<typeof useBreakdownComputed>;
}

function BreakdownDataRegion(p: BreakdownFrameProps) {
  return (
    <div className={cn(p.status !== "success" && "px-4 py-4")}>
      <DataState
        status={p.status}
        error={p.raw.error}
        onRetry={p.raw.onRetry}
        loadingState={p.raw.loadingState}
        emptyState={p.raw.emptyState}
        errorState={p.raw.errorState}
        labels={p.view.labels}
        skeletonRows={5}
      >
        <BreakdownChartBody
          computed={p.computed}
          dataset={p.dataset}
          onSliceSelect={p.raw.onSliceSelect}
          state={p.state}
          view={p.view}
        />
      </DataState>
    </div>
  );
}

function BreakdownFrame(p: BreakdownFrameProps) {
  const classic = p.view.surface === "classic";
  const settled = p.status === "success";
  const header = (
    <ChartHeaderBar
      grandTotal={p.computed.data.grandTotal}
      showTotal={settled}
      title={p.raw.title ?? p.view.labels.title}
      titleId={p.titleId}
      unit={p.computed.measure?.unit}
      view={p.view}
    />
  );
  const legend = settled ? (
    <BreakdownLegendFooter
      classic={classic}
      hiddenSegments={p.state.hiddenSegments}
      labels={p.view.labels}
      onShowAll={p.state.showAll}
      onToggleSegment={p.state.toggleSegment}
      segVals={p.computed.data.segVals}
      segmentLabel={p.computed.segmentDim?.label}
    />
  ) : null;

  return (
    <div className={bcFrame}>
      {classic ? header : null}
      <div className={bcInner}>
        {!classic ? header : null}
        <BreakdownDataRegion {...p} />
        {!classic ? legend : null}
      </div>
      {classic ? legend : null}
    </div>
  );
}

export function BreakdownChart<TSource = BreakdownChartData>(raw: BreakdownChartProps<TSource>) {
  const adapted = useAdaptedData(raw);
  const status = resolveDataStatus(raw.status, isBreakdownEmpty(adapted));
  const dataset = adapted ?? EMPTY_BREAKDOWN_DATA;
  const titleId = useId();
  const view = useBreakdownView(raw);
  const state = useBreakdownState(raw, dataset);
  const computed = useBreakdownComputed(dataset, state, view, raw.palette);

  return (
    <div
      {...stripChartProps(raw)}
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      className={cn(bcRoot, raw.className)}
      data-slot="breakdown-chart"
      data-surface={view.surface}
      data-status={status}
    >
      <BreakdownFrame
        computed={computed}
        dataset={dataset}
        raw={raw}
        state={state}
        status={status}
        titleId={titleId}
        view={view}
      />
    </div>
  );
}
