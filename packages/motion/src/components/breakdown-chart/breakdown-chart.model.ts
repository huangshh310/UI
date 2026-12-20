import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type { ReactNode } from "react";
import type {
  BreakdownChartLabels,
  BreakdownChartSurface,
  BreakdownDimension,
  BreakdownMeasure,
  BreakdownRecord,
} from "./breakdown-chart.types.js";

export interface NormalizedDimVal {
  value: string;
  label: string;
  color: string;
  icon?: ReactNode;
}

export interface BreakdownView {
  surface: BreakdownChartSurface;
  reduced: boolean;
  labels: BreakdownChartLabels;
  formatValue: (value: number) => string;
}

export const DEFAULT_BREAKDOWN_CHART_LABELS: BreakdownChartLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无分布数据",
  title: "工作量分布",
  measure: "指标",
  slice: "分组",
  segment: "堆叠",
  none: "无",
  showAll: "显示全部",
  noSegmentHint: "选择堆叠维度以拆分柱状图",
  pickerOptions: (label) => `${label}选项`,
  pickerAria: (label, current) => `${label}：${current}`,
  barAria: (label, value, unit) => (unit ? `${label}：${value} ${unit}` : `${label}：${value}`),
  tooltipTotal: (value, unit) => (unit ? `共 ${value} ${unit}` : `共 ${value}`),
  tableAria: (sliceLabel) => `${sliceLabel}分布明细`,
  legendAria: (segmentLabel) => `${segmentLabel}——点击显示或隐藏`,
  legendFallback: "图例",
  measureFallback: "数值",
  sliceFallback: "分类",
};

export const CLEAN_PALETTE = [
  "var(--ui-destructive)",
  "var(--ui-context-tools)",
  "var(--ui-trail)",
  "var(--ui-window-tools)",
  "color-mix(in oklab, var(--ui-foreground) 30%, var(--ui-card))",
  "var(--ui-kept)",
  "var(--ui-context-file)",
  "var(--ui-context-tool)",
] as const;

export const CLASSIC_PALETTE = [
  "var(--ui-context-user)",
  "var(--ui-context-file)",
  "var(--ui-trail)",
  "var(--ui-window-tools)",
  "color-mix(in oklab, var(--ui-foreground) 30%, var(--ui-card))",
  "var(--ui-kept)",
  "var(--ui-context-tools)",
  "var(--ui-context-tool)",
] as const;

export function normalizeDimValues(
  dim: BreakdownDimension | undefined,
  surface: BreakdownChartSurface,
  customPalette?: readonly string[],
): NormalizedDimVal[] {
  if (!dim) return [];
  const basePalette = surface === "classic" ? CLASSIC_PALETTE : CLEAN_PALETTE;
  const palette = customPalette?.length ? customPalette : basePalette;
  return dim.values.map((entry, idx) => {
    const fallbackColor = palette[idx % palette.length] ?? "var(--ui-trail-strong)";
    if (typeof entry === "string") {
      return { value: entry, label: entry, color: fallbackColor };
    }
    return {
      value: entry.value,
      label: entry.label ?? entry.value,
      color: entry.color ?? fallbackColor,
      icon: entry.icon,
    };
  });
}

export interface SliceRowData {
  slice: NormalizedDimVal;
  visibleTotal: number;
  allSegments: {
    seg: NormalizedDimVal;
    value: number;
    hidden: boolean;
  }[];
}

function recordMeasureAmount(rec: BreakdownRecord, measure: BreakdownMeasure): number {
  if (!measure.field) return 1;
  const raw = rec[measure.field];
  return typeof raw === "number" && Number.isFinite(raw) ? Math.max(0, raw) : 0;
}

function accumulateGrid(
  records: readonly BreakdownRecord[],
  sliceKey: string,
  segKey: string | null,
  measure: BreakdownMeasure,
) {
  const totals = new Map<string, number>();
  const cells = new Map<string, number>();
  for (const rec of records) {
    const sv = String(rec[sliceKey] ?? "");
    const amt = recordMeasureAmount(rec, measure);
    totals.set(sv, (totals.get(sv) ?? 0) + amt);
    if (segKey) {
      const cellKey = `${sv}\u0000${String(rec[segKey] ?? "")}`;
      cells.set(cellKey, (cells.get(cellKey) ?? 0) + amt);
    }
  }
  return { totals, cells };
}

export function computeBreakdownData(params: {
  records: readonly BreakdownRecord[];
  sliceDim: BreakdownDimension | undefined;
  segmentDim: BreakdownDimension | undefined;
  measure: BreakdownMeasure | undefined;
  hiddenSegments: ReadonlySet<string>;
  surface: BreakdownChartSurface;
  palette?: readonly string[];
}) {
  const { records, sliceDim, segmentDim, measure, hiddenSegments, surface, palette } = params;
  const sliceVals = normalizeDimValues(sliceDim, surface, palette);
  const segVals = normalizeDimValues(segmentDim, surface, palette);
  if (!sliceDim || !measure) {
    return { rows: [] as SliceRowData[], segVals, grandTotal: 0, maxVisible: 10 };
  }

  const { totals, cells } = accumulateGrid(records, sliceDim.key, segmentDim?.key ?? null, measure);
  let grandTotal = 0;
  let maxVisible = 0;

  const rows: SliceRowData[] = sliceVals.map((slice) => {
    if (!segmentDim) {
      const v = Math.round((totals.get(slice.value) ?? 0) * 100) / 100;
      grandTotal += v;
      if (v > maxVisible) maxVisible = v;
      return { slice, visibleTotal: v, allSegments: [] };
    }
    const allSegments = segVals.map((seg) => {
      const value = Math.round((cells.get(`${slice.value}\u0000${seg.value}`) ?? 0) * 100) / 100;
      return { seg, value, hidden: hiddenSegments.has(seg.value) };
    });
    const visibleTotal = allSegments.reduce((sum, s) => sum + (s.hidden ? 0 : s.value), 0);
    grandTotal += visibleTotal;
    if (visibleTotal > maxVisible) maxVisible = visibleTotal;
    return { slice, visibleTotal, allSegments };
  });

  return { rows, segVals, grandTotal, maxVisible };
}

export function computeNiceAxis(maxValue: number): { maxTick: number; ticks: number[] } {
  const safeMax = Math.max(1, maxValue);
  const rawStep = safeMax / 5;
  const mag = 10 ** Math.floor(Math.log10(rawStep));
  const norm = rawStep / mag;
  const niceNorm = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 5 ? 5 : 10;
  const step = niceNorm * mag;
  const tickCount = Math.max(2, Math.ceil(safeMax / step));
  const maxTick = tickCount * step;
  const ticks = Array.from({ length: tickCount + 1 }, (_, i) => i * step);
  return { maxTick, ticks };
}

export function formatBreakdownNum(n: number): string {
  const safe = Number.isFinite(n) ? n : 0;
  return Number.isInteger(safe)
    ? new Intl.NumberFormat(undefined).format(safe)
    : new Intl.NumberFormat(undefined, {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      }).format(safe);
}
