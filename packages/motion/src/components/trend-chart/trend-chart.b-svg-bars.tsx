"use client";

import { cn } from "@matt-ui/utils";
import { motion } from "motion/react";
import { useId, useMemo } from "react";
import {
  buildAreaPaths,
  buildBarGroups,
  buildLineSegments,
  clampNum,
  pointY,
  resolveSeriesColor,
  type TrendBarGroup,
  type TrendDomain,
  type TrendSegment,
} from "./trend-chart.a-math.js";
import type { TrendChartVariant, TrendFillConfig, TrendSeries } from "./trend-chart.types.js";
import { tcBarItem } from "./trend-chart.variants.js";

const TREND_EASE = [0.22, 1, 0.36, 1] as const;

interface ComputedSeries {
  series: TrendSeries;
  seriesIndex: number;
  color: string;
  segments: TrendSegment[];
  areas: string[];
}

function computeSvgSeries(
  series: readonly TrendSeries[],
  count: number,
  domain: TrendDomain,
  showArea: boolean,
): ComputedSeries[] {
  const baselineY = domain.min <= 0 && domain.max >= 0 ? pointY(0, domain) : 100;
  return series.map((item, seriesIndex) => {
    const segments = buildLineSegments(item.values, count, domain);
    return {
      series: item,
      seriesIndex,
      color: resolveSeriesColor(item, seriesIndex),
      segments,
      areas: showArea ? buildAreaPaths(segments, baselineY) : [],
    };
  });
}

function TrendSvgDefs(
  p: Pick<TrendPlotVisualProps, "fill" | "reducedMotion"> & {
    clipId: string;
    gradPrefix: string;
    computed: readonly ComputedSeries[];
    showArea: boolean;
    isSparkline: boolean;
    animKey: string;
  },
) {
  const startOpacity = clampNum(p.fill?.opacity ?? (p.isSparkline ? 0.16 : 0.2), 0, 1);
  const fadePct = Math.round(clampNum(p.fill?.fade ?? 1, 0.1, 1) * 100);
  const transition = p.reducedMotion ? { duration: 0 } : { duration: 0.55, ease: TREND_EASE };
  return (
    <defs>
      <clipPath id={p.clipId}>
        <motion.rect
          key={p.animKey}
          x={0}
          y={-6}
          height={112}
          initial={p.reducedMotion ? { width: 100 } : { width: 0 }}
          animate={{ width: 100 }}
          transition={transition}
        />
      </clipPath>
      {p.showArea &&
        p.computed.map((item) =>
          item.series.previous ? null : (
            <linearGradient
              key={`g-${item.seriesIndex}`}
              id={`${p.gradPrefix}-${item.seriesIndex}`}
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop offset="0%" stopColor={item.color} stopOpacity={startOpacity} />
              <stop offset={`${fadePct}%`} stopColor={item.color} stopOpacity={0} />
            </linearGradient>
          ),
        )}
    </defs>
  );
}

function TrendStrokePaths(p: {
  ordered: readonly ComputedSeries[];
  gradPrefix: string;
  showArea: boolean;
}) {
  return (
    <>
      {p.showArea &&
        p.ordered.map((item) =>
          item.series.previous
            ? null
            : item.areas.map((d, idx) => (
                <path
                  key={`a-${item.seriesIndex}-${idx}`}
                  data-slot="trend-chart-area"
                  d={d}
                  fill={`url(#${p.gradPrefix}-${item.seriesIndex})`}
                />
              )),
        )}
      {p.ordered.map((item) =>
        item.segments.map((seg, idx) =>
          seg.path ? (
            <path
              key={`l-${item.seriesIndex}-${idx}`}
              data-slot="trend-chart-line"
              data-previous={item.series.previous ? "true" : undefined}
              d={seg.path}
              fill="none"
              stroke={item.color}
              strokeWidth={item.series.previous ? 1.25 : 1.5}
              strokeOpacity={item.series.previous ? 0.55 : 1}
              strokeDasharray={item.series.previous ? "3 3" : undefined}
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          ) : null,
        ),
      )}
    </>
  );
}

export interface TrendPlotVisualProps {
  series: readonly TrendSeries[];
  count: number;
  domain: TrendDomain;
  variant: TrendChartVariant;
  activeIndex: number | null;
  fill?: TrendFillConfig;
  reducedMotion: boolean;
}

function TrendSvgCanvas(p: Omit<TrendPlotVisualProps, "activeIndex">) {
  const safeId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const clipId = `tc-clip-${safeId}`;
  const gradPrefix = `tc-grad-${safeId}`;
  const isSparkline = p.variant === "sparkline";
  const showArea = p.variant === "area" || isSparkline;
  const computed = useMemo(
    () => computeSvgSeries(p.series, p.count, p.domain, showArea),
    [p.series, p.count, p.domain, showArea],
  );
  const ordered = [
    ...computed.filter((item) => item.series.previous),
    ...computed.filter((item) => !item.series.previous),
  ];
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="block size-full overflow-visible"
    >
      <TrendSvgDefs
        clipId={clipId}
        gradPrefix={gradPrefix}
        computed={computed}
        showArea={showArea}
        isSparkline={isSparkline}
        fill={p.fill}
        animKey={`${p.variant}-${p.count}-${p.series.length}`}
        reducedMotion={p.reducedMotion}
      />
      <g clipPath={`url(#${clipId})`}>
        <TrendStrokePaths ordered={ordered} gradPrefix={gradPrefix} showArea={showArea} />
      </g>
    </svg>
  );
}

function TrendBarColumn(p: {
  group: TrendBarGroup;
  count: number;
  dense: boolean;
  dim: boolean;
  reducedMotion: boolean;
}) {
  const transition = p.reducedMotion
    ? { duration: 0 }
    : { duration: 0.42, delay: Math.min(0.28, p.group.index * 0.012), ease: TREND_EASE };
  return (
    <div
      data-slot="trend-chart-bar-group"
      data-dim={p.dim ? "true" : undefined}
      className={cn("flex h-full min-w-0 flex-1 items-end", p.dense ? "gap-[1px]" : "gap-[3px]")}
    >
      {p.group.bars.map((bar) => (
        <motion.span
          key={`${p.count}-${p.group.index}-${bar.seriesIndex}`}
          data-slot="trend-chart-bar"
          data-previous={bar.previous ? "true" : undefined}
          data-dim={p.dim ? "true" : undefined}
          initial={p.reducedMotion ? false : { scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={transition}
          className={cn(tcBarItem, bar.previous && "bg-muted-foreground/25")}
          style={{
            height: `${bar.heightPct}%`,
            backgroundColor: bar.previous ? undefined : bar.color,
            transformOrigin: "bottom",
          }}
        />
      ))}
    </div>
  );
}

export function TrendPlotVisual(p: TrendPlotVisualProps) {
  const groups = useMemo(
    () => (p.variant === "bar" ? buildBarGroups(p.series, p.count, p.domain) : []),
    [p.variant, p.series, p.count, p.domain],
  );
  const dense = p.count > 16;
  if (p.variant !== "bar") return <TrendSvgCanvas {...p} />;
  return (
    <div
      data-slot="trend-chart-bars"
      className={cn("flex size-full items-end", dense ? "gap-[2px]" : "gap-1.5")}
    >
      {groups.map((group) => (
        <TrendBarColumn
          key={group.index}
          group={group}
          count={p.count}
          dense={dense}
          dim={p.activeIndex !== null && p.activeIndex !== group.index}
          reducedMotion={p.reducedMotion}
        />
      ))}
    </div>
  );
}
