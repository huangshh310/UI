import { useId, useMemo, useState } from "react";
import {
  type BuiltSeriesPaths,
  buildSegmentedPaths,
  computeSeriesBounds,
  type PlotCoord,
} from "./kpi-board.a-model.js";
import { clampKpiPct, KpiPlotScrubber } from "./kpi-board.c-charts.js";
import type { KpiBoardPoint } from "./kpi-board.types.js";

function OverviewTooltip({
  curr,
  prev,
  width,
  currentLabel,
  previousLabel,
  formatValue,
}: {
  curr: PlotCoord;
  prev: PlotCoord | null;
  width: number;
  currentLabel: string;
  previousLabel: string;
  formatValue: (v: number) => string;
}) {
  return (
    <div
      data-kb-overview-tooltip=""
      style={{ left: `${clampKpiPct(curr.x, width, 18)}%` }}
      className="pointer-events-none absolute top-1 z-20 min-w-[148px] -translate-x-1/2 rounded-lg bg-popover px-2.5 py-2 text-xs text-popover-foreground shadow-md ring-1 ring-border"
    >
      <p className="m-0 mb-1 font-medium text-foreground">{curr.label}</p>
      <div className="flex items-center justify-between gap-3 tabular-nums">
        <span className="inline-flex items-center gap-1.5 text-muted-foreground">
          <span className="h-0.5 w-2.5 rounded-full bg-signal" />
          {currentLabel}
        </span>
        <span className="font-medium text-foreground">{formatValue(curr.value)}</span>
      </div>
      {prev ? (
        <div className="mt-0.5 flex items-center justify-between gap-3 tabular-nums">
          <span className="inline-flex items-center gap-1.5 text-muted-foreground">
            <span className="h-0.5 w-2.5 border-t border-dashed border-signal/60" />
            {previousLabel}
          </span>
          <span className="text-muted-foreground">{formatValue(prev.value)}</span>
        </div>
      ) : null}
    </div>
  );
}

function OverviewHoverMarkers({
  h,
  activeCurr,
  activePrev,
}: {
  h: number;
  activeCurr: PlotCoord | null;
  activePrev: PlotCoord | null;
}) {
  if (!activeCurr) return null;
  return (
    <g>
      <line
        x1={activeCurr.x}
        y1={0}
        x2={activeCurr.x}
        y2={h}
        stroke="var(--ui-border-strong)"
        strokeWidth="1"
        vectorEffect="non-scaling-stroke"
      />
      {activePrev ? (
        <circle
          cx={activePrev.x}
          cy={activePrev.y}
          r="3"
          fill="var(--ui-signal)"
          fillOpacity="0.45"
          stroke="var(--ui-card)"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
      ) : null}
      <circle
        cx={activeCurr.x}
        cy={activeCurr.y}
        r="4"
        fill="var(--ui-signal)"
        stroke="var(--ui-card)"
        strokeWidth="1.5"
        vectorEffect="non-scaling-stroke"
      />
    </g>
  );
}

function OverviewSeriesPaths({
  gradId,
  currBuilt,
  prevBuilt,
}: {
  gradId: string;
  currBuilt: BuiltSeriesPaths;
  prevBuilt: BuiltSeriesPaths;
}) {
  return (
    <>
      {prevBuilt.line ? (
        <path
          d={prevBuilt.line}
          fill="none"
          stroke="var(--ui-signal)"
          strokeOpacity="0.35"
          strokeWidth="1.25"
          strokeDasharray="3 3"
          vectorEffect="non-scaling-stroke"
        />
      ) : null}
      {currBuilt.area ? <path d={currBuilt.area} fill={`url(#${gradId})`} /> : null}
      {currBuilt.line ? (
        <path
          d={currBuilt.line}
          fill="none"
          stroke="var(--ui-signal)"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      ) : null}
    </>
  );
}

interface OverviewSvgProps {
  w: number;
  h: number;
  gradId: string;
  currBuilt: BuiltSeriesPaths;
  prevBuilt: BuiltSeriesPaths;
  activeCurr: PlotCoord | null;
  activePrev: PlotCoord | null;
}

function OverviewSvg(p: OverviewSvgProps) {
  return (
    <svg
      viewBox={`0 0 ${p.w} ${p.h}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      className="block h-full w-full overflow-visible"
    >
      <defs>
        <linearGradient id={p.gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--ui-signal)" stopOpacity="0.16" />
          <stop offset="100%" stopColor="var(--ui-signal)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <OverviewSeriesPaths gradId={p.gradId} currBuilt={p.currBuilt} prevBuilt={p.prevBuilt} />
      <OverviewHoverMarkers h={p.h} activeCurr={p.activeCurr} activePrev={p.activePrev} />
    </svg>
  );
}

function OverviewGridlines() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 flex flex-col justify-between"
    >
      <span className="h-[0.5px] w-full bg-border/75" />
      <span className="h-[0.5px] w-full bg-border/75" />
      <span className="h-[0.5px] w-full bg-border/75" />
    </div>
  );
}

function OverviewAxis({ points }: { points: readonly KpiBoardPoint[] }) {
  if (points.length === 0) return null;
  const midIdx = Math.floor(points.length / 2);
  return (
    <div className="flex items-center justify-between text-[11px] leading-4 text-muted-foreground tabular-nums select-none">
      <span>{points[0]?.label ?? ""}</span>
      <span>{points[midIdx]?.label ?? ""}</span>
      <span>{points[points.length - 1]?.label ?? ""}</span>
    </div>
  );
}

export interface KpiOverviewChartProps {
  current: readonly KpiBoardPoint[];
  previous: readonly KpiBoardPoint[];
  ariaLabel: string;
  currentLabel: string;
  previousLabel: string;
  formatValue: (value: number) => string;
}

interface OverviewPlotAreaProps {
  w: number;
  h: number;
  gradId: string;
  currBuilt: BuiltSeriesPaths;
  prevBuilt: BuiltSeriesPaths;
  activeIdx: number | null;
  activeCurr: PlotCoord | null;
  activePrev: PlotCoord | null;
  count: number;
  ariaLabel: string;
  currentLabel: string;
  previousLabel: string;
  formatValue: (value: number) => string;
  onChange: (next: number | null) => void;
}

function OverviewPlotArea(p: OverviewPlotAreaProps) {
  return (
    <div className="relative h-[136px] w-full rounded-sm has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring">
      <OverviewGridlines />
      <OverviewSvg
        w={p.w}
        h={p.h}
        gradId={p.gradId}
        currBuilt={p.currBuilt}
        prevBuilt={p.prevBuilt}
        activeCurr={p.activeCurr}
        activePrev={p.activePrev}
      />
      <KpiPlotScrubber
        count={p.count}
        activeIndex={p.activeIdx}
        ariaLabel={p.ariaLabel}
        valueText={
          p.activeCurr ? `${p.activeCurr.label} ${p.formatValue(p.activeCurr.value)}` : undefined
        }
        onChange={p.onChange}
      />
      {p.activeCurr ? (
        <OverviewTooltip
          curr={p.activeCurr}
          prev={p.activePrev}
          width={p.w}
          currentLabel={p.currentLabel}
          previousLabel={p.previousLabel}
          formatValue={p.formatValue}
        />
      ) : null}
    </div>
  );
}

export function KpiOverviewChart({
  current,
  previous,
  ariaLabel,
  currentLabel,
  previousLabel,
  formatValue,
}: KpiOverviewChartProps) {
  const gradId = `kb-over-${useId()}`;
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const w = 480;
  const h = 136;

  const { currBuilt, prevBuilt } = useMemo(() => {
    const { min, max } = computeSeriesBounds([current, previous]);
    return {
      currBuilt: buildSegmentedPaths(current, w, h, min, max),
      prevBuilt: buildSegmentedPaths(previous, w, h, min, max),
    };
  }, [current, previous]);

  const activeCurr = activeIdx !== null ? (currBuilt.coords[activeIdx] ?? null) : null;
  const activePrev = activeIdx !== null ? (prevBuilt.coords[activeIdx] ?? null) : null;

  return (
    <div className="mt-3 flex min-h-0 flex-1 flex-col justify-end gap-1.5">
      <OverviewPlotArea
        w={w}
        h={h}
        gradId={gradId}
        currBuilt={currBuilt}
        prevBuilt={prevBuilt}
        activeIdx={activeIdx}
        activeCurr={activeCurr}
        activePrev={activePrev}
        count={current.length}
        ariaLabel={ariaLabel}
        currentLabel={currentLabel}
        previousLabel={previousLabel}
        formatValue={formatValue}
        onChange={setActiveIdx}
      />
      <OverviewAxis points={current} />
    </div>
  );
}
