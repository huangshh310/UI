"use client";

import { cn } from "@matt-ui/utils";
import {
  activeXPercent,
  pointY,
  resolveSeriesColor,
  type TrendDomain,
} from "./trend-chart.a-math.js";
import type { TrendChartData, TrendChartVariant, TrendSeries } from "./trend-chart.types.js";
import { tcGridLine, tcGuideLine, tcMiniPill, tcTooltipCard } from "./trend-chart.variants.js";

export function TrendGridBackdrop({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 flex flex-col justify-between"
    >
      <span className={tcGridLine} />
      <span className={tcGridLine} />
      <span className={tcGridLine} />
    </div>
  );
}

interface TrendScrubMarkersProps {
  series: readonly TrendSeries[];
  activeIndex: number;
  xPct: number;
  domain: TrendDomain;
  variant: TrendChartVariant;
}

function TrendScrubMarkers({ series, activeIndex, xPct, domain, variant }: TrendScrubMarkersProps) {
  if (variant === "bar") return null;
  const isSparkline = variant === "sparkline";
  return (
    <>
      <span
        aria-hidden="true"
        data-slot="trend-chart-guide"
        className={tcGuideLine}
        style={{ left: `${xPct}%` }}
      />
      {series.map((item, idx) => {
        const val = item.values[activeIndex];
        if (typeof val !== "number" || !Number.isFinite(val)) return null;
        const small = isSparkline || Boolean(item.previous);
        return (
          <span
            key={item.id ?? `${item.label}-${idx}`}
            aria-hidden="true"
            data-slot="trend-chart-dot"
            className={cn(
              "pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-card",
              small ? "size-1.5" : "size-2",
            )}
            style={{
              left: `${xPct}%`,
              top: `${pointY(val, domain)}%`,
              backgroundColor: resolveSeriesColor(item, idx),
            }}
          />
        );
      })}
    </>
  );
}

interface TrendTooltipCardProps {
  data: TrendChartData;
  activeIndex: number;
  xPct: number;
  format: (n: number) => string;
  noValue: string;
}

function TrendTooltipCard({ data, activeIndex, xPct, format, noValue }: TrendTooltipCardProps) {
  const title = data.tooltipLabels?.[activeIndex] ?? data.labels[activeIndex] ?? "";
  const flipLeft = xPct > 56;
  const posStyle = flipLeft
    ? { right: `${100 - xPct}%`, marginRight: 10 }
    : { left: `${xPct}%`, marginLeft: 10 };

  return (
    <output
      aria-live="polite"
      data-slot="trend-chart-tooltip"
      className={tcTooltipCard}
      style={posStyle}
    >
      <span className="block font-medium text-popover-foreground">{title}</span>
      <span aria-hidden="true" className="my-1.5 block border-t border-border" />
      <span className="grid gap-1">
        {data.series.map((item, idx) => {
          const val = item.values[activeIndex];
          const formatted = typeof val === "number" && Number.isFinite(val) ? format(val) : noValue;
          const color = resolveSeriesColor(item, idx);
          return (
            <span
              key={item.id ?? `${item.label}-${idx}`}
              className="flex items-center justify-between gap-3"
            >
              <span className="flex min-w-0 items-center gap-1.5 text-muted-foreground">
                {item.previous ? (
                  <span
                    aria-hidden="true"
                    className="inline-block w-3 shrink-0 border-t-[1.5px] border-dashed"
                    style={{ borderColor: color }}
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="inline-block size-2 shrink-0 rounded-full"
                    style={{ backgroundColor: color }}
                  />
                )}
                <span className="truncate">{item.label}</span>
              </span>
              <span className="font-medium text-popover-foreground tabular-nums">{formatted}</span>
            </span>
          );
        })}
      </span>
    </output>
  );
}

interface TrendMiniPillProps {
  data: TrendChartData;
  activeIndex: number;
  xPct: number;
  format: (n: number) => string;
  noValue: string;
}

function resolvePillAnchor(xPct: number) {
  if (xPct < 22) return { alignClass: "left-0", posStyle: undefined };
  if (xPct > 78) return { alignClass: "right-0", posStyle: undefined };
  return { alignClass: "-translate-x-1/2", posStyle: { left: `${xPct}%` } };
}

function formatPrimaryAt(
  data: TrendChartData,
  activeIndex: number,
  format: (n: number) => string,
  noValue: string,
): string {
  const primary = data.series.find((s) => !s.previous) ?? data.series[0];
  const val = primary?.values[activeIndex];
  return typeof val === "number" && Number.isFinite(val) ? format(val) : noValue;
}

function TrendMiniPill({ data, activeIndex, xPct, format, noValue }: TrendMiniPillProps) {
  const formatted = formatPrimaryAt(data, activeIndex, format, noValue);
  const dateLabel = data.tooltipLabels?.[activeIndex] ?? data.labels[activeIndex] ?? "";
  const { alignClass, posStyle } = resolvePillAnchor(xPct);

  return (
    <output
      aria-live="polite"
      data-slot="trend-chart-pill"
      className={cn(tcMiniPill, alignClass)}
      style={posStyle}
    >
      <strong className="font-semibold">{formatted}</strong>
      {dateLabel && <span className="opacity-80">{dateLabel}</span>}
    </output>
  );
}

export interface TrendScrubOverlayProps {
  data: TrendChartData;
  activeIndex: number | null;
  domain: TrendDomain;
  variant: TrendChartVariant;
  showCard: boolean;
  showTooltip: boolean;
  format: (n: number) => string;
  noValue: string;
}

export function TrendScrubOverlay({
  data,
  activeIndex,
  domain,
  variant,
  showCard,
  showTooltip,
  format,
  noValue,
}: TrendScrubOverlayProps) {
  if (activeIndex === null) return null;
  const xPct = activeXPercent(activeIndex, data.labels.length, variant === "bar");
  return (
    <>
      <TrendScrubMarkers
        series={data.series}
        activeIndex={activeIndex}
        xPct={xPct}
        domain={domain}
        variant={variant}
      />
      {showTooltip &&
        (showCard ? (
          <TrendTooltipCard
            data={data}
            activeIndex={activeIndex}
            xPct={xPct}
            format={format}
            noValue={noValue}
          />
        ) : (
          <TrendMiniPill
            data={data}
            activeIndex={activeIndex}
            xPct={xPct}
            format={format}
            noValue={noValue}
          />
        ))}
    </>
  );
}
