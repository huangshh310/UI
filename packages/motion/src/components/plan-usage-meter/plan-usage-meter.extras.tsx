"use client";

import { cn } from "@matt-ui/utils";
import { motion } from "motion/react";
import {
  computeDailyAverage,
  computeUsageState,
  formatMeterInt,
} from "./plan-usage-meter.model.js";
import type {
  PlanUsageDay,
  PlanUsageLimit,
  PlanUsageMeterSurface,
  PlanUsageState,
} from "./plan-usage-meter.types.js";

function dayBarStyleClass(isFuture: boolean, active: boolean, dimmed: boolean): string {
  if (isFuture) return "cursor-default bg-border/60";
  if (active) return "cursor-pointer bg-(--ui-trail)";
  if (dimmed) return "cursor-pointer bg-muted-foreground/20 opacity-60";
  return "cursor-pointer bg-muted-foreground/28 hover:bg-(--ui-trail)/85";
}

interface DayBarProps {
  day: PlanUsageDay;
  idx: number;
  max: number;
  unit: string;
  active: boolean;
  dimmed: boolean;
  reducedMotion: boolean;
  onHover: (day: PlanUsageDay) => void;
}

const SparklineDayBar = ({
  day,
  idx,
  max,
  unit,
  active,
  dimmed,
  reducedMotion,
  onHover,
}: DayBarProps) => {
  const isFuture = day.value === null;
  const heightPct = isFuture ? 7 : Math.max(14, (day.value! / max) * 100);
  const skipAnim = reducedMotion || isFuture;
  return (
    <motion.button
      type="button"
      disabled={isFuture}
      aria-label={
        isFuture ? `${day.label} 尚无数据` : `${day.label} ${formatMeterInt(day.value!)} ${unit}`
      }
      initial={skipAnim ? false : { scaleY: 0 }}
      animate={{ scaleY: 1 }}
      transition={
        skipAnim
          ? { duration: 0 }
          : { duration: 0.48, delay: Math.min(0.4, idx * 0.016), ease: [0.22, 1, 0.36, 1] }
      }
      onMouseEnter={() => !isFuture && onHover(day)}
      onFocus={() => !isFuture && onHover(day)}
      style={{ height: `${heightPct}%`, transformOrigin: "bottom" }}
      className={cn(
        "flex-1 rounded-[2px] border-0 p-0 transition-all",
        dayBarStyleClass(isFuture, active, dimmed),
      )}
    />
  );
};

const SparklineCaption = ({
  hoveredDay,
  avg,
  unit,
}: {
  hoveredDay: PlanUsageDay | null;
  avg: number;
  unit: string;
}) => (
  <div className="flex items-center justify-between gap-2 text-[11px]">
    <span className="font-medium tracking-[0.04em] uppercase text-muted-foreground">每日趋势</span>
    <span className="text-muted-foreground">
      {hoveredDay && hoveredDay.value !== null ? (
        <>
          <strong className="font-medium text-foreground">{hoveredDay.label}</strong> ·{" "}
          {formatMeterInt(hoveredDay.value)} {unit}
        </>
      ) : (
        <>
          日均 <strong className="font-medium text-foreground">{formatMeterInt(avg)}</strong> / 天
        </>
      )}
    </span>
  </div>
);

export const UsageDailySparkline = ({
  daily,
  unit,
  hoveredDay,
  reducedMotion,
  onHoverDay,
}: {
  daily?: readonly PlanUsageDay[];
  unit: string;
  hoveredDay: PlanUsageDay | null;
  reducedMotion: boolean;
  onHoverDay: (day: PlanUsageDay | null) => void;
}) => {
  if (!daily || daily.length === 0) return null;
  const max = Math.max(1, ...daily.map((d) => d.value ?? 0));
  const avg = computeDailyAverage(daily);
  const hasHover = Boolean(hoveredDay && hoveredDay.value !== null);

  return (
    <div
      className="grid grid-cols-1 min-w-0 gap-2 border-t border-border/70 pt-3"
      onMouseLeave={() => onHoverDay(null)}
    >
      <SparklineCaption hoveredDay={hoveredDay} avg={avg} unit={unit} />
      <div className="flex h-8 items-end gap-[2px]">
        {daily.map((day, idx) => (
          <SparklineDayBar
            key={`${daily.length}-${day.label}-${idx}`}
            day={day}
            idx={idx}
            max={max}
            unit={unit}
            active={hoveredDay?.label === day.label}
            dimmed={hasHover && hoveredDay?.label !== day.label}
            reducedMotion={reducedMotion}
            onHover={onHoverDay}
          />
        ))}
      </div>
    </div>
  );
};

function resolveLimitBarColor(state: PlanUsageState, surface: PlanUsageMeterSurface): string {
  if (state === "limit") return "var(--ui-destructive)";
  if (state === "warn") return "var(--ui-context-tools)";
  return surface === "classic" ? "var(--ui-foreground)" : "var(--ui-trail)";
}

const LimitProgressBar = ({
  infinite,
  ratio,
  barColor,
}: {
  infinite: boolean;
  ratio: number;
  barColor: string;
}) => {
  if (infinite) {
    return (
      <div
        aria-hidden="true"
        style={{
          backgroundImage:
            "repeating-linear-gradient(-45deg, var(--ui-border) 0 3px, transparent 3px 7px)",
        }}
        className="h-1.5 w-full rounded-full bg-muted/40"
      />
    );
  }
  return (
    <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-muted">
      <span
        style={{ width: `${Math.min(100, ratio * 100)}%`, backgroundColor: barColor }}
        className="absolute inset-y-0 left-0 rounded-full transition-[width] duration-300"
      />
    </div>
  );
};

const LimitCardItem = ({
  lim,
  warnAt,
  surface,
}: {
  lim: PlanUsageLimit;
  warnAt: number;
  surface: PlanUsageMeterSurface;
}) => {
  const infinite = lim.total === undefined || lim.total === null;
  const ratio = !infinite && lim.total! > 0 ? lim.used / lim.total! : 0;
  const st = infinite ? "ok" : computeUsageState(ratio, warnAt);
  const barColor = resolveLimitBarColor(st, surface);
  const dec = lim.decimals ?? 0;
  const totalText = infinite
    ? "∞"
    : `${formatMeterInt(lim.total!, dec)}${lim.unit ? ` ${lim.unit}` : ""}`;

  return (
    <div className="grid min-w-0 gap-1">
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <span className="truncate">{lim.label}</span>
        {st !== "ok" && (
          <span
            title={st === "limit" ? "已达上限" : "接近上限"}
            style={{ backgroundColor: barColor }}
            className="size-1.5 shrink-0 rounded-full"
          />
        )}
      </div>
      <p className="m-0 text-xs tabular-nums">
        <strong className="font-semibold text-foreground">{formatMeterInt(lim.used, dec)}</strong>
        <span className="text-muted-foreground"> / {totalText}</span>
      </p>
      <LimitProgressBar infinite={infinite} ratio={ratio} barColor={barColor} />
    </div>
  );
};

export const UsageLimitsGrid = ({
  limits,
  warnAt,
  surface,
}: {
  limits?: readonly PlanUsageLimit[];
  warnAt: number;
  surface: PlanUsageMeterSurface;
}) => {
  if (!limits || limits.length === 0) return null;
  return (
    <div className="grid grid-cols-1 gap-3 border-t border-border/70 pt-3 @min-[24rem]/pum:grid-cols-3">
      {limits.map((lim) => (
        <LimitCardItem key={lim.label} lim={lim} warnAt={warnAt} surface={surface} />
      ))}
    </div>
  );
};
