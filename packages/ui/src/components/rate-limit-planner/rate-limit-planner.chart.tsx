"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  DAY_MINUTES,
  type DayLoadProfile,
  formatClockMinutes,
  SAMPLE_STEP,
  toWindowRel,
} from "./rate-limit-planner.math.js";
import { ChartPlotOverlays } from "./rate-limit-planner.overlays.js";
import { CHART_HEIGHT, RateLimitChartSvg } from "./rate-limit-planner.svg.js";
import type { RateLimitCheckpoint, RateLimitPlannerLabels } from "./rate-limit-planner.types.js";

function useChartWidth(ref: React.RefObject<HTMLDivElement | null>): number {
  const [width, setWidth] = useState(548);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const sync = () => {
      const next = Math.round(el.getBoundingClientRect().width);
      if (next > 0) setWidth(next);
    };
    sync();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return width;
}

function ChartAxisRow({ startHour }: { startHour: number }) {
  return (
    <div data-slot="rate-limit-planner-row">
      <span />
      <div data-slot="rate-limit-planner-axis" aria-hidden="true">
        {Array.from({ length: 8 }, (_, idx) => (
          <span key={idx} style={{ left: `${idx * 12.5}%` }}>
            {formatClockMinutes(startHour * 60 + idx * 180)}
          </span>
        ))}
      </div>
    </div>
  );
}

function ChartScaleMarks({
  firstLimit,
  buffer,
  maxY,
  formatValue,
}: {
  firstLimit: number;
  buffer: number;
  maxY: number;
  formatValue: (value: number) => string;
}) {
  const limitY = CHART_HEIGHT - (firstLimit / maxY) * CHART_HEIGHT;
  const bufferY = CHART_HEIGHT - ((firstLimit * buffer) / maxY) * CHART_HEIGHT;
  return (
    <div data-slot="rate-limit-planner-scale" aria-hidden="true">
      <span data-limit="true" style={{ top: `${limitY}px` }}>
        {formatValue(firstLimit)}
      </span>
      <span style={{ top: `${bufferY}px` }}>{formatValue(firstLimit * buffer)}</span>
    </div>
  );
}

function resolveHoverRel(event: React.PointerEvent<HTMLDivElement>): number {
  const rect = event.currentTarget.getBoundingClientRect();
  const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / Math.max(1, rect.width)));
  return Math.round((ratio * DAY_MINUTES) / SAMPLE_STEP) * SAMPLE_STEP;
}

interface RateLimitChartProps {
  profile: DayLoadProfile;
  buffer: number;
  startHour: number;
  now?: number;
  checkpoint?: RateLimitCheckpoint;
  previewTotal?: readonly number[] | null;
  labels: RateLimitPlannerLabels;
  formatValue: (value: number) => string;
}

export function RateLimitChart(props: RateLimitChartProps) {
  const { profile, buffer, startHour, now, checkpoint, previewTotal, labels, formatValue } = props;
  const uid = useId();
  const chartRef = useRef<HTMLDivElement | null>(null);
  const width = useChartWidth(chartRef);
  const [hoverRel, setHoverRel] = useState<number | null>(null);
  const nowRel = now !== undefined ? toWindowRel(now, startHour) : null;
  const cpRel = checkpoint ? toWindowRel(checkpoint.at, startHour) : null;
  const firstLimit = profile.limitSeries[0] ?? profile.baseLimit;
  const sharedPlot = { profile, nowRel, cpRel, hoverRel, width };

  return (
    <>
      <div data-slot="rate-limit-planner-row" className="h-[132px]">
        <ChartScaleMarks
          firstLimit={firstLimit}
          buffer={buffer}
          maxY={profile.maxY}
          formatValue={formatValue}
        />
        <div
          ref={chartRef}
          data-slot="rate-limit-planner-chart"
          onPointerMove={(e) => setHoverRel(resolveHoverRel(e))}
          onPointerLeave={() => setHoverRel(null)}
        >
          <RateLimitChartSvg
            uid={uid}
            buffer={buffer}
            previewTotal={previewTotal}
            {...sharedPlot}
          />
          <ChartPlotOverlays
            startHour={startHour}
            checkpoint={checkpoint}
            labels={labels}
            formatValue={formatValue}
            {...sharedPlot}
          />
        </div>
      </div>
      <ChartAxisRow startHour={startHour} />
    </>
  );
}
