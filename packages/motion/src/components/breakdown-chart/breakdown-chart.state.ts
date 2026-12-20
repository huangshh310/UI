"use client";

import { useMemo, useState } from "react";
import { type BreakdownView, computeBreakdownData } from "./breakdown-chart.model.js";
import type {
  BreakdownChartBaseProps,
  BreakdownChartData,
  BreakdownChartProps,
} from "./breakdown-chart.types.js";

export const EMPTY_BREAKDOWN_DATA: BreakdownChartData = {
  records: [],
  dimensions: [],
  measures: [],
};

export function isBreakdownEmpty(adapted: BreakdownChartData | undefined): boolean {
  return (
    !adapted ||
    adapted.records.length === 0 ||
    adapted.dimensions.length === 0 ||
    adapted.measures.length === 0
  );
}

export function stripChartProps<TSource>(raw: BreakdownChartProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _t,
    measure: _m,
    defaultMeasure: _dm,
    onMeasureChange: _omc,
    slice: _sl,
    defaultSlice: _ds,
    onSliceChange: _osc,
    segment: _sg,
    defaultSegment: _dg,
    onSegmentChange: _ogc,
    hiddenSegments: _hs,
    defaultHiddenSegments: _dhs,
    onHiddenSegmentsChange: _ohsc,
    onSliceSelect: _oss,
    surface: _sf,
    palette: _pl,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    ...rest
  } = raw;
  return rest;
}

function useControllableKey(
  controlled: string | undefined,
  initial: string,
  fallback: string,
  onChange?: (next: string) => void,
) {
  const [inner, setInner] = useState(initial);
  const value = controlled ?? (inner || fallback);
  const set = (next: string) => {
    if (controlled === undefined) setInner(next);
    onChange?.(next);
  };
  return [value, set] as const;
}

function useHiddenSegmentsState(raw: BreakdownChartBaseProps) {
  const [innerHidden, setInnerHidden] = useState<string[]>(() => [
    ...(raw.defaultHiddenSegments ?? []),
  ]);
  const hiddenList = raw.hiddenSegments ?? innerHidden;
  const hiddenSegments = useMemo(() => new Set(hiddenList), [hiddenList]);
  const commitHidden = (next: string[]) => {
    if (raw.hiddenSegments === undefined) setInnerHidden(next);
    raw.onHiddenSegmentsChange?.(next);
  };
  const toggleSegment = (val: string) => {
    const next = hiddenSegments.has(val)
      ? hiddenList.filter((item) => item !== val)
      : [...hiddenList, val];
    commitHidden(next);
  };
  return { hiddenSegments, commitHidden, toggleSegment, showAll: () => commitHidden([]) };
}

export function useBreakdownState(raw: BreakdownChartBaseProps, dataset: BreakdownChartData) {
  const firstMeasure = dataset.measures[0]?.key ?? "";
  const firstSlice = dataset.dimensions[0]?.key ?? "";
  const secondDim = dataset.dimensions[1]?.key ?? "none";

  const [measureKey, changeMeasure] = useControllableKey(
    raw.measure,
    raw.defaultMeasure ?? firstMeasure,
    firstMeasure,
    raw.onMeasureChange,
  );
  const [sliceKey, setSliceKey] = useControllableKey(
    raw.slice,
    raw.defaultSlice ?? firstSlice,
    firstSlice,
    raw.onSliceChange,
  );
  const [segmentKey, setSegmentKey] = useControllableKey(
    raw.segment,
    raw.defaultSegment ?? secondDim,
    secondDim,
    raw.onSegmentChange,
  );
  const [activeSlice, setActiveSlice] = useState<string | null>(null);
  const { hiddenSegments, commitHidden, toggleSegment, showAll } = useHiddenSegmentsState(raw);

  const changeSegment = (next: string) => {
    setSegmentKey(next);
    commitHidden([]);
  };
  const changeSlice = (next: string) => {
    setSliceKey(next);
    setActiveSlice(null);
    if (next === segmentKey) changeSegment("none");
  };

  return {
    measureKey,
    changeMeasure,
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

export function useBreakdownComputed(
  dataset: BreakdownChartData,
  state: ReturnType<typeof useBreakdownState>,
  view: BreakdownView,
  palette?: readonly string[],
) {
  const measure = dataset.measures.find((m) => m.key === state.measureKey) ?? dataset.measures[0];
  const sliceDim =
    dataset.dimensions.find((d) => d.key === state.sliceKey) ?? dataset.dimensions[0];
  const segmentDim =
    state.segmentKey === "none"
      ? undefined
      : dataset.dimensions.find((d) => d.key === state.segmentKey);
  const data = useMemo(
    () =>
      computeBreakdownData({
        records: dataset.records,
        sliceDim,
        segmentDim,
        measure,
        hiddenSegments: state.hiddenSegments,
        surface: view.surface,
        palette,
      }),
    [dataset.records, sliceDim, segmentDim, measure, state.hiddenSegments, view.surface, palette],
  );
  return { measure, sliceDim, segmentDim, data };
}
