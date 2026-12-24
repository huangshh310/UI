import { buildRcLinePath, formatRcMoneyK, type LinePointCoord } from "./revenue-chat.a-model.js";
import type { RevenueForecastChart, RevenueTrendChart } from "./revenue-chat.types.js";

export interface PreparedLineSeries {
  minVal: number;
  maxVal: number;
  primary: { path: string; area: string; coords: (LinePointCoord | null)[] };
  secondary: { path: string; coords: (LinePointCoord | null)[] };
  target: { path: string; coords: (LinePointCoord | null)[] } | null;
  primaryLabel: string;
  secondaryLabel: string;
  targetLabel?: string;
}

const collectNumbers = (arr: readonly (number | null)[] | undefined): number[] =>
  (arr ?? []).filter((v): v is number => v !== null && Number.isFinite(v));

function computeAxisBounds(chart: RevenueTrendChart | RevenueForecastChart) {
  const nums =
    chart.kind === "trend"
      ? [...collectNumbers(chart.current), ...collectNumbers(chart.previous)]
      : [
          ...collectNumbers(chart.actual),
          ...collectNumbers(chart.forecast),
          ...collectNumbers(chart.target),
        ];
  const rawMin = nums.length > 0 ? Math.min(...nums) : 0;
  const rawMax = nums.length > 0 ? Math.max(...nums) : 100;
  const pad = Math.max(10, (rawMax - rawMin) * 0.18);
  return {
    minVal: Math.max(0, Math.floor((rawMin - pad) / 10) * 10),
    maxVal: Math.ceil((rawMax + pad) / 10) * 10,
  };
}

export function prepareLineSeries(
  chart: RevenueTrendChart | RevenueForecastChart,
  width: number,
  height: number,
): PreparedLineSeries {
  const { minVal, maxVal } = computeAxisBounds(chart);
  if (chart.kind === "trend") {
    return {
      minVal,
      maxVal,
      primary: buildRcLinePath(chart.current, width, height, minVal, maxVal),
      secondary: buildRcLinePath(chart.previous, width, height, minVal, maxVal),
      target: null,
      primaryLabel: chart.currentLabel ?? "本年度",
      secondaryLabel: chart.previousLabel ?? "去年同期",
    };
  }
  return {
    minVal,
    maxVal,
    primary: buildRcLinePath(chart.actual, width, height, minVal, maxVal),
    secondary: buildRcLinePath(chart.forecast, width, height, minVal, maxVal),
    target: chart.target ? buildRcLinePath(chart.target, width, height, minVal, maxVal) : null,
    primaryLabel: chart.actualLabel ?? "实际营收",
    secondaryLabel: chart.forecastLabel ?? "预测走势",
    targetLabel: chart.target ? (chart.targetLabel ?? "目标线") : undefined,
  };
}

export function RcLineLegend({
  kind,
  prepared,
}: {
  kind: "trend" | "forecast";
  prepared: PreparedLineSeries;
}) {
  const dashBorder = kind === "forecast" ? "border-palette-blue" : "border-muted-foreground/60";
  return (
    <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
      <span className="inline-flex items-center gap-1.5">
        <span aria-hidden="true" className="h-[3px] w-2.5 rounded-full bg-palette-blue" />
        <span>{prepared.primaryLabel}</span>
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span aria-hidden="true" className={`h-0 w-2.5 border-t-2 border-dashed ${dashBorder}`} />
        <span>{prepared.secondaryLabel}</span>
      </span>
      {prepared.targetLabel ? (
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="h-0 w-2.5 border-t-2 border-dashed border-palette-green"
          />
          <span>{prepared.targetLabel}</span>
        </span>
      ) : null}
    </div>
  );
}

function TooltipRow({
  label,
  value,
  tone,
}: {
  label: string;
  value: number | null | undefined;
  tone?: "success";
}) {
  if (value === null || value === undefined) return null;
  const valCls = tone === "success" ? "font-medium text-success" : "font-medium text-foreground";
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-muted-foreground">{label}</span>
      <span className={valCls}>{formatRcMoneyK(value)}</span>
    </div>
  );
}

export function RcLineHoverTooltip({
  label,
  hoverIdx,
  leftPct,
  chart,
  prepared,
}: {
  label: string;
  hoverIdx: number;
  leftPct: number;
  chart: RevenueTrendChart | RevenueForecastChart;
  prepared: PreparedLineSeries;
}) {
  const pVal = chart.kind === "trend" ? chart.current[hoverIdx] : chart.actual[hoverIdx];
  const sVal = chart.kind === "trend" ? chart.previous[hoverIdx] : chart.forecast[hoverIdx];
  const tVal = chart.kind === "forecast" ? chart.target?.[hoverIdx] : undefined;

  return (
    <div
      data-rcb-tooltip=""
      style={{ left: `${Math.min(82, Math.max(18, leftPct))}%` }}
      className="pointer-events-none absolute top-1 z-20 min-w-[138px] -translate-x-1/2 rounded-lg bg-popover px-2.5 py-2 text-xs text-popover-foreground shadow-md ring-1 ring-border tabular-nums"
    >
      <p className="m-0 mb-1 font-medium text-foreground">{label}</p>
      <TooltipRow label={prepared.primaryLabel} value={pVal} />
      <TooltipRow label={prepared.secondaryLabel} value={sVal} />
      {prepared.targetLabel ? (
        <TooltipRow label={prepared.targetLabel} value={tVal} tone="success" />
      ) : null}
    </div>
  );
}
