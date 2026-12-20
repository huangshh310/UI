"use client";

import { cn } from "@matt-ui/utils";
import { useReducedMotion } from "motion/react";
import { useMemo, useState } from "react";
import { computeBreakdownData, formatBreakdownNum } from "./breakdown-chart.model.js";
import { DimensionPicker } from "./breakdown-chart.picker.js";
import { BreakdownPlot } from "./breakdown-chart.plot.js";
import { BreakdownLegendFooter, BreakdownLinkedTable } from "./breakdown-chart.table.js";
import type { BreakdownChartProps, BreakdownChartSurface } from "./breakdown-chart.types.js";
import { bcFrame, bcInner, bcRoot } from "./breakdown-chart.variants.js";

function stripChartProps(raw: BreakdownChartProps) {
  const {
    records: _r,
    dimensions: _d,
    measures: _m,
    title: _t,
    defaultMeasure: _dm,
    defaultSlice: _ds,
    defaultSegment: _dg,
    surface: _sf,
    className: _cn,
    ...rest
  } = raw;
  return rest;
}

function useBreakdownState(raw: BreakdownChartProps) {
  const firstMeasure = raw.measures[0]?.key ?? "";
  const firstSlice = raw.dimensions[0]?.key ?? "";
  const secondDim = raw.dimensions[1]?.key ?? "none";

  const [measureKey, setMeasureKey] = useState(raw.defaultMeasure ?? firstMeasure);
  const [sliceKey, setSliceKey] = useState(raw.defaultSlice ?? firstSlice);
  const [segmentKey, setSegmentKey] = useState(raw.defaultSegment ?? secondDim);
  const [hiddenSegments, setHiddenSegments] = useState<Set<string>>(() => new Set());
  const [activeSlice, setActiveSlice] = useState<string | null>(null);

  const changeSlice = (next: string) => {
    setSliceKey(next);
    setActiveSlice(null);
    if (next === segmentKey) {
      setSegmentKey("none");
      setHiddenSegments(new Set());
    }
  };
  const changeSegment = (next: string) => {
    setSegmentKey(next);
    setHiddenSegments(new Set());
  };
  const toggleSegment = (val: string) => {
    setHiddenSegments((prev) => {
      const next = new Set(prev);
      if (next.has(val)) next.delete(val);
      else next.add(val);
      return next;
    });
  };
  const showAll = () => setHiddenSegments(new Set());

  return {
    measureKey,
    setMeasureKey,
    sliceKey,
    changeSlice,
    segmentKey,
    changeSegment,
    hiddenSegments,
    toggleSegment,
    showAll,
    activeSlice,
    setActiveSlice,
  };
}

function useBreakdownComputed(
  raw: BreakdownChartProps,
  state: ReturnType<typeof useBreakdownState>,
  surface: BreakdownChartSurface,
) {
  const measure = raw.measures.find((m) => m.key === state.measureKey) ?? raw.measures[0];
  const sliceDim = raw.dimensions.find((d) => d.key === state.sliceKey) ?? raw.dimensions[0];
  const segmentDim =
    state.segmentKey === "none"
      ? undefined
      : raw.dimensions.find((d) => d.key === state.segmentKey);
  const data = useMemo(
    () =>
      computeBreakdownData({
        records: raw.records,
        sliceDim,
        segmentDim,
        measure,
        hiddenSegments: state.hiddenSegments,
        surface,
      }),
    [raw.records, sliceDim, segmentDim, measure, state.hiddenSegments, surface],
  );
  return { measure, sliceDim, segmentDim, data };
}

function ChartHeaderBar({
  title,
  grandTotal,
  unit,
  classic,
}: {
  title: string;
  grandTotal: number;
  unit?: string;
  classic: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-baseline justify-between gap-2",
        classic ? "px-2.5 pt-1 pb-2" : "px-4 pt-4 pb-1",
      )}
    >
      <p className="m-0 text-[15px] leading-6 font-semibold tracking-tight text-card-foreground">
        {title}
      </p>
      <div className="flex items-baseline gap-1.5 tabular-nums">
        <strong className="text-sm font-semibold text-card-foreground">
          {formatBreakdownNum(grandTotal)}
        </strong>
        {unit ? <span className="text-xs text-muted-foreground">{unit}</span> : null}
      </div>
    </div>
  );
}

function PickerToolbar({
  raw,
  state,
}: {
  raw: BreakdownChartProps;
  state: ReturnType<typeof useBreakdownState>;
}) {
  const measureOpts = raw.measures.map((m) => ({ value: m.key, label: m.label }));
  const sliceOpts = raw.dimensions.map((d) => ({ value: d.key, label: d.label }));
  const segmentOpts = [
    { value: "none", label: "无" },
    ...raw.dimensions
      .filter((d) => d.key !== state.sliceKey)
      .map((d) => ({ value: d.key, label: d.label })),
  ];

  return (
    <div className="grid grid-cols-1 gap-2.5 px-4 pt-2.5 pb-1 @min-[24rem]/bc:grid-cols-3">
      <DimensionPicker
        label="指标"
        onChange={state.setMeasureKey}
        options={measureOpts}
        value={state.measureKey}
      />
      <DimensionPicker
        label="分组"
        onChange={state.changeSlice}
        options={sliceOpts}
        value={state.sliceKey}
      />
      <DimensionPicker
        label="堆叠"
        onChange={state.changeSegment}
        options={segmentOpts}
        value={state.segmentKey}
      />
    </div>
  );
}

function BreakdownChartBody({
  raw,
  state,
  computed,
  surface,
  reduced,
}: {
  raw: BreakdownChartProps;
  state: ReturnType<typeof useBreakdownState>;
  computed: ReturnType<typeof useBreakdownComputed>;
  surface: BreakdownChartSurface;
  reduced: boolean;
}) {
  const { measure, sliceDim, data } = computed;
  return (
    <>
      <PickerToolbar raw={raw} state={state} />
      <BreakdownPlot
        activeSlice={state.activeSlice}
        maxVisible={data.maxVisible}
        onHoverSlice={state.setActiveSlice}
        reduced={reduced}
        rows={data.rows}
        surface={surface}
        unit={measure?.unit ?? ""}
      />
      <BreakdownLinkedTable
        activeSlice={state.activeSlice}
        hiddenSegments={state.hiddenSegments}
        measureLabel={measure?.label ?? "数值"}
        onHoverSlice={state.setActiveSlice}
        rows={data.rows}
        segVals={data.segVals}
        sliceLabel={sliceDim?.label ?? "分类"}
        surface={surface}
      />
    </>
  );
}

export function BreakdownChart(raw: BreakdownChartProps) {
  const reduced = Boolean(useReducedMotion());
  const surface = raw.surface ?? "clean";
  const classic = surface === "classic";
  const title = raw.title ?? "工作量分布";
  const state = useBreakdownState(raw);
  const computed = useBreakdownComputed(raw, state, surface);
  const header = (
    <ChartHeaderBar
      classic={classic}
      grandTotal={computed.data.grandTotal}
      title={title}
      unit={computed.measure?.unit}
    />
  );
  const legend = (
    <BreakdownLegendFooter
      classic={classic}
      hiddenSegments={state.hiddenSegments}
      onShowAll={state.showAll}
      onToggleSegment={state.toggleSegment}
      segVals={computed.data.segVals}
      segmentLabel={computed.segmentDim?.label}
    />
  );

  return (
    <div
      {...stripChartProps(raw)}
      className={cn(bcRoot, raw.className)}
      data-slot="breakdown-chart"
      data-surface={surface}
    >
      <div className={bcFrame}>
        {classic ? header : null}
        <div className={bcInner}>
          {!classic ? header : null}
          <BreakdownChartBody
            computed={computed}
            raw={raw}
            reduced={reduced}
            state={state}
            surface={surface}
          />
          {!classic ? legend : null}
        </div>
        {classic ? legend : null}
      </div>
    </div>
  );
}
