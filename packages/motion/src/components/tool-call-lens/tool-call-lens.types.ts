import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps } from "react";

export type ToolCallLensSurface = "clean" | "classic";
export type ToolCallLensRange = "24h" | "7d" | "30d";
export type ToolCallLensOutcome = "ok" | "slow" | "error" | "denied";
export type ToolCallLensTrend = "slower" | "faster" | "steady";

export interface ToolCallLensEvent {
  id: string;
  at: number;
  latencyMs: number;
  outcome?: ToolCallLensOutcome;
  tool?: string;
}

export interface ToolCallLensNote {
  id?: string;
  start: number;
  end: number;
  text: string;
}

export interface ToolCallLensWindow {
  start: number;
  end: number;
}

export interface ToolCallLensData {
  title?: string;
  subtitle?: string;
  events: readonly ToolCallLensEvent[];
  domain?: ToolCallLensWindow;
  intro?: ToolCallLensWindow;
  notes?: readonly ToolCallLensNote[];
  ranges?: readonly ToolCallLensRange[];
  baselineP95?: number;
}

export interface ToolCallLensWindowSummary {
  window: ToolCallLensWindow | null;
  range: ToolCallLensRange;
  selectedOutcome: ToolCallLensOutcome | null;
  count: number;
  p50: number | null;
  p95: number | null;
  baselineP95: number | null;
  deltaPct: number | null;
  trend: ToolCallLensTrend | null;
  counts: Record<ToolCallLensOutcome, number>;
  errorCount: number;
  errorRatePct: number;
}

export interface ToolCallLensLabels extends DataStateLabels {
  regionLabel: string;
  defaultTitle: string;
  defaultSubtitle: string;
  rangeLegend: string;
  outcomeLegend: string;
  p95Label: string;
  fullRangeSpan: (range: ToolCallLensRange) => string;
  slowerBadge: (pct: number) => string;
  fasterBadge: (pct: number) => string;
  steadyBadge: string;
  windowStartLabel: string;
  windowEndLabel: string;
  clearWindowLabel: string;
  plotHint: string;
  steadyExplanation: string;
  emptyWindowExplanation: string;
  slowWindowExplanation: (p95: number, slowCount: number, errorCount: number) => string;
  outcomeOk: string;
  outcomeSlow: string;
  outcomeError: string;
  outcomeDenied: string;
  callsMetric: string;
  p50Metric: string;
  errorsMetric: string;
  unitMs: string;
}

export interface ToolCallLensBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  surface?: ToolCallLensSurface;
  range?: ToolCallLensRange;
  defaultRange?: ToolCallLensRange;
  onRangeChange?: (range: ToolCallLensRange) => void;
  slowAfter?: number;
  explain?: (summary: ToolCallLensWindowSummary) => string | undefined;
  labels?: Partial<ToolCallLensLabels>;
}

export type ToolCallLensProps<TSource = ToolCallLensData> = ToolCallLensBaseProps &
  DataSourceProps<ToolCallLensData, TSource>;

export interface ToolCallLensClassifiedEvent {
  id: string;
  at: number;
  latencyMs: number;
  outcome: ToolCallLensOutcome;
  tool?: string;
}

export interface ToolCallLensTick {
  at: number;
  ratio: number;
  label: string;
}

export interface ToolCallLensDerived {
  domain: ToolCallLensWindow;
  events: readonly ToolCallLensClassifiedEvent[];
  window: ToolCallLensWindow | null;
  windowLabel: string | null;
  hasDenied: boolean;
  summary: ToolCallLensWindowSummary;
  explanation: string;
  explanationMuted: boolean;
  xTicks: readonly ToolCallLensTick[];
}

export interface ToolCallLensViewContext {
  surface: ToolCallLensSurface;
  labels: ToolCallLensLabels;
  reducedMotion: boolean;
}
