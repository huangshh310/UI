import { type RefObject, useId, useMemo, useRef, useState } from "react";
import { formatRcMoneyK } from "./revenue-chat.a-model.js";
import { RevenueAskPopover } from "./revenue-chat.b-ask-popover.js";
import {
  type PreparedLineSeries,
  prepareLineSeries,
  RcLineHoverTooltip,
  RcLineLegend,
} from "./revenue-chat.b-line-parts.js";
import {
  buildPointerHandlers,
  computeBandMetrics,
  handleLineChartKey,
  type LineSel,
  useLineChartSelection,
} from "./revenue-chat.b-line-sel.js";
import { RcLinePlotSvg } from "./revenue-chat.b-line-svg.js";
import type {
  RevenueChatFocus,
  RevenueChatLabels,
  RevenueChatSurface,
  RevenueForecastChart,
  RevenueTrendChart,
} from "./revenue-chat.types.js";
import { rcbCardClass } from "./revenue-chat.variants.js";

const PLOT_W = 640;
const PLOT_H = 152;

interface RcLineStageProps {
  chart: RevenueTrendChart | RevenueForecastChart;
  caption?: string;
  gradId: string;
  prepared: PreparedLineSeries;
  sel: LineSel;
  reducedMotion: boolean;
  plotRef: RefObject<HTMLDivElement | null>;
  onFocusChange: (focused: boolean) => void;
}

function RcLinePlotStage({ plotRef, ...p }: RcLineStageProps) {
  const band = computeBandMetrics(p.sel);
  const pointer = buildPointerHandlers(p.sel);
  const hoverIdx = p.sel.picked || p.sel.dragStart !== null ? null : p.sel.hoverIdx;

  return (
    <div
      ref={plotRef}
      role="grid"
      tabIndex={0}
      aria-label={p.caption ?? "周期营收趋势图"}
      data-rcb-line-plot=""
      onFocus={() => p.onFocusChange(true)}
      onBlur={() => p.onFocusChange(false)}
      onKeyDown={(e) => handleLineChartKey(e, p.sel)}
      {...pointer}
      style={{ height: PLOT_H }}
      className="relative w-full cursor-crosshair touch-pan-y rounded-md select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <RcLinePlotSvg
        w={PLOT_W}
        h={PLOT_H}
        gradId={p.gradId}
        chart={p.chart}
        prepared={p.prepared}
        hoverIdx={hoverIdx}
        reducedMotion={p.reducedMotion}
      />
      {band.hasBand ? (
        <div
          aria-hidden="true"
          data-rcb-pick=""
          style={{ left: `${band.leftPct}%`, width: `${band.widthPct}%` }}
          className="pointer-events-none absolute inset-y-1 border-x border-signal/55 bg-signal/10"
        />
      ) : null}
      {hoverIdx !== null ? (
        <RcLineHoverTooltip
          label={p.chart.labels[hoverIdx] ?? ""}
          hoverIdx={hoverIdx}
          leftPct={(hoverIdx / band.maxIdx) * 100}
          chart={p.chart}
          prepared={p.prepared}
        />
      ) : null}
    </div>
  );
}

interface RcLineBodyProps extends RcLineStageProps {
  labels: RevenueChatLabels;
  onAskFocus: (question: string, focus: RevenueChatFocus) => void;
}

function RcLineBody(p: RcLineBodyProps) {
  const band = computeBandMetrics(p.sel);
  const midLabel = p.chart.labels[Math.floor(p.sel.count / 2)] ?? "";

  return (
    <div className="grid grid-cols-[44px_minmax(0,1fr)] gap-2">
      <div className="flex flex-col justify-between py-2 text-[11px] text-muted-foreground tabular-nums select-none">
        <span>{formatRcMoneyK(p.prepared.maxVal)}</span>
        <span>{formatRcMoneyK((p.prepared.maxVal + p.prepared.minVal) / 2)}</span>
        <span>{formatRcMoneyK(p.prepared.minVal)}</span>
      </div>
      <div className="relative">
        <RcLinePlotStage {...p} />
        {p.sel.picked ? (
          <RevenueAskPopover
            key={`${p.sel.picked.label}-${p.sel.picked.from}-${p.sel.picked.to}`}
            focus={p.sel.picked}
            leftPct={band.leftPct + band.widthPct / 2}
            reducedMotion={p.reducedMotion}
            labels={p.labels}
            onSubmit={(q, f) => {
              p.onAskFocus(q, f);
              p.sel.clearPick();
            }}
            onClose={() => {
              p.sel.clearPick();
              p.plotRef.current?.focus();
            }}
          />
        ) : null}
        <div className="mt-1 flex items-center justify-between text-[11px] text-muted-foreground tabular-nums select-none">
          <span>{p.chart.labels[0] ?? ""}</span>
          <span>{midLabel}</span>
          <span>{p.chart.labels[p.sel.count - 1] ?? ""}</span>
        </div>
      </div>
    </div>
  );
}

export interface RevenueLineChartProps {
  chart: RevenueTrendChart | RevenueForecastChart;
  caption?: string;
  turnId?: string;
  surface: RevenueChatSurface;
  reducedMotion: boolean;
  labels: RevenueChatLabels;
  onAskFocus: (question: string, focus: RevenueChatFocus) => void;
}

export function RevenueLineChart(p: RevenueLineChartProps) {
  const gradId = `rcb-grad-${useId()}`;
  const plotRef = useRef<HTMLDivElement>(null);
  const [focused, setFocused] = useState(false);
  const sel = useLineChartSelection(p.chart, p.turnId);
  const prepared = useMemo(() => prepareLineSeries(p.chart, PLOT_W, PLOT_H), [p.chart]);

  return (
    <div data-rcb-chart={p.chart.kind} className="flex flex-col gap-1.5">
      <div className={rcbCardClass(p.surface, "px-4 pt-3.5 pb-3")}>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[12.5px] leading-4">
          <span className="truncate font-medium text-muted-foreground">
            {p.caption ?? "周期营收趋势"}
          </span>
          <RcLineLegend kind={p.chart.kind} prepared={prepared} />
        </div>
        <RcLineBody
          chart={p.chart}
          caption={p.caption}
          gradId={gradId}
          prepared={prepared}
          sel={sel}
          reducedMotion={p.reducedMotion}
          labels={p.labels}
          plotRef={plotRef}
          onFocusChange={setFocused}
          onAskFocus={p.onAskFocus}
        />
      </div>
      <p className="m-0 px-0.5 text-xs leading-4 text-muted-foreground">
        {p.labels.dragHint}
        {focused ? ` · ${p.labels.keyboardDragHint}` : ""}
      </p>
    </div>
  );
}
