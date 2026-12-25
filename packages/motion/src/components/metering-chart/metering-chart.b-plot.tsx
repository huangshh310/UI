"use client";

import { cn } from "@matt-ui/utils";
import { motion } from "motion/react";
import { useMemo, type KeyboardEvent } from "react";
import {
  computeNiceAxisScale,
  computeXAxisTickIndices,
  interpolatePaletteColor,
} from "./metering-chart.a-math.js";
import { MeteringTooltip } from "./metering-chart.a-tooltip.js";
import type { MeteringChartLabels, MeteringDay } from "./metering-chart.types.js";
import { mcBar, mcBarSlot, mcGridLine, mcPlotFigure } from "./metering-chart.variants.js";

const GRID_RATIOS = [0, 1 / 3, 2 / 3, 1] as const;

function resolveNextPlotIndex(
  key: string,
  current: number | null,
  total: number,
): number | null | undefined {
  if (total <= 0) return undefined;
  if (key === "Escape") return null;
  if (key === "Home") return 0;
  if (key === "End") return total - 1;
  if (key === "ArrowRight") return current === null ? 0 : Math.min(total - 1, current + 1);
  if (key === "ArrowLeft") return current === null ? total - 1 : Math.max(0, current - 1);
  return undefined;
}

const LiveBarSweep = () => (
  <motion.span
    aria-hidden="true"
    data-slot="metering-chart-live-sweep"
    className="pointer-events-none absolute inset-x-0 h-3/5"
    style={{
      background:
        "linear-gradient(180deg, transparent 0%, rgba(255,255,255,0.42) 50%, transparent 100%)",
    }}
    initial={{ y: "120%" }}
    animate={{ y: ["120%", "-120%"] }}
    transition={{ duration: 2.2, ease: "easeInOut", repeat: Infinity, repeatDelay: 0.5 }}
  />
);

interface BarSlotProps {
  day: MeteringDay;
  index: number;
  maxY: number;
  baseColor: string;
  isLiveBar: boolean;
  isActive: boolean;
  isDimmed: boolean;
  reducedMotion: boolean;
  onHover: (index: number) => void;
}

const MeteringBarSlot = (p: BarSlotProps) => {
  const pct =
    p.day.value <= 0 ? 0 : Math.max(2, Math.min(100, (p.day.value / Math.max(1, p.maxY)) * 100));
  const bg = `linear-gradient(180deg, ${p.baseColor} 0%, color-mix(in srgb, ${p.baseColor} 42%, transparent) 100%)`;
  const transition = p.reducedMotion
    ? { duration: 0 }
    : { duration: 0.42, delay: p.index * 0.018, ease: [0.22, 1, 0.36, 1] as const };
  return (
    <div
      data-slot="metering-chart-bar-slot"
      data-index={p.index}
      onMouseEnter={() => p.onHover(p.index)}
      className={mcBarSlot}
    >
      <motion.div
        data-slot="metering-chart-bar"
        data-index={p.index}
        data-active={String(p.isActive)}
        data-dimmed={String(p.isDimmed)}
        data-live={String(p.isLiveBar)}
        className={cn(mcBar, p.isDimmed ? "opacity-40" : "opacity-100")}
        style={{ height: `${pct}%`, originY: 1, background: bg }}
        initial={p.reducedMotion ? false : { scaleY: 0 }}
        animate={{ scaleY: 1 }}
        transition={transition}
      >
        {p.isLiveBar && !p.reducedMotion && <LiveBarSweep />}
      </motion.div>
    </div>
  );
};

const YAxisColumn = ({
  ticks,
  height,
  axisFormat,
}: {
  ticks: readonly [number, number, number, number];
  height: number;
  axisFormat: (n: number) => string;
}) => (
  <div
    aria-hidden="true"
    data-slot="metering-chart-y-axis"
    className="relative min-w-7 select-none text-right text-[11px] leading-none text-muted-foreground tabular-nums"
    style={{ height }}
  >
    {ticks.map((tick, idx) => (
      <span
        key={idx}
        className="absolute right-0 -translate-y-1/2"
        style={{ top: `${GRID_RATIOS[idx]! * 100}%` }}
      >
        {axisFormat(tick)}
      </span>
    ))}
  </div>
);

const XAxisRow = ({ days }: { days: readonly MeteringDay[] }) => {
  const tickIndices = useMemo(() => computeXAxisTickIndices(days.length), [days.length]);
  return (
    <div
      aria-hidden="true"
      data-slot="metering-chart-x-axis"
      className="relative col-start-2 h-4 select-none text-[11px] leading-4 text-muted-foreground tabular-nums"
    >
      {tickIndices.map((idx) => (
        <span
          key={idx}
          className="absolute top-0 -translate-x-1/2 whitespace-nowrap"
          style={{ left: `${((idx + 0.5) / Math.max(1, days.length)) * 100}%` }}
        >
          {days[idx]?.label}
        </span>
      ))}
    </div>
  );
};

export interface MeteringPlotProps {
  days: readonly MeteringDay[];
  titleText: string;
  live: boolean;
  badgeText: string;
  colors: readonly string[];
  accent: string;
  height: number;
  breakdownLimit: number;
  format: (n: number) => string;
  axisFormat: (n: number) => string;
  labels: MeteringChartLabels;
  activeIndex: number | null;
  onActiveIndexChange: (index: number | null) => void;
  reducedMotion: boolean;
}

const PlotBarsLayer = ({ p, maxY }: { p: MeteringPlotProps; maxY: number }) => (
  <div className="relative z-10 flex h-full w-full items-end">
    {p.days.map((day, idx) => {
      const isLiveBar = p.live && idx === p.days.length - 1;
      const color = isLiveBar ? p.accent : interpolatePaletteColor(p.colors, idx, p.days.length);
      return (
        <MeteringBarSlot
          key={`${day.label}-${idx}`}
          day={day}
          index={idx}
          maxY={maxY}
          baseColor={color}
          isLiveBar={isLiveBar}
          isActive={p.activeIndex === idx}
          isDimmed={p.activeIndex !== null && p.activeIndex !== idx}
          reducedMotion={p.reducedMotion}
          onHover={p.onActiveIndexChange}
        />
      );
    })}
  </div>
);

const PlotBarsStage = ({ p, maxY }: { p: MeteringPlotProps; maxY: number }) => {
  const activeDay = p.activeIndex !== null ? p.days[p.activeIndex] : undefined;
  return (
    <div
      className="relative min-w-0"
      style={{ height: p.height }}
      onMouseLeave={() => p.onActiveIndexChange(null)}
    >
      {GRID_RATIOS.map((ratio, idx) => (
        <div
          key={idx}
          aria-hidden="true"
          className={mcGridLine}
          style={{ top: `${ratio * 100}%` }}
        />
      ))}
      <PlotBarsLayer p={p} maxY={maxY} />
      {activeDay && p.activeIndex !== null && (
        <MeteringTooltip
          day={activeDay}
          index={p.activeIndex}
          total={p.days.length}
          isLiveBar={p.live && p.activeIndex === p.days.length - 1}
          badgeText={p.badgeText}
          format={p.format}
          breakdownLimit={p.breakdownLimit}
          otherLabel={p.labels.other}
        />
      )}
    </div>
  );
};

export function MeteringPlot(props: MeteringPlotProps) {
  const { maxY, ticks } = useMemo(() => computeNiceAxisScale(props.days), [props.days]);
  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const next = resolveNextPlotIndex(event.key, props.activeIndex, props.days.length);
    if (next === undefined) return;
    event.preventDefault();
    props.onActiveIndexChange(next);
  };

  return (
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- 绘图区支持方向键、Home 与 End 漫游日计量柱
    <figure
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 绘图区需支持键盘聚焦漫游
      tabIndex={0}
      aria-label={props.labels.plotAriaLabel(props.titleText, props.days.length)}
      data-slot="metering-chart-plot"
      onKeyDown={handleKeyDown}
      onBlur={() => props.onActiveIndexChange(null)}
      className={mcPlotFigure}
    >
      <YAxisColumn ticks={ticks} height={props.height} axisFormat={props.axisFormat} />
      <PlotBarsStage p={props} maxY={maxY} />
      <XAxisRow days={props.days} />
    </figure>
  );
}
