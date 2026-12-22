"use client";

import { cn } from "@matt-ui/utils";
import { motion } from "motion/react";
import {
  computeDailyAverage,
  computeUsageState,
  type MeterView,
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
  active: boolean;
  dimmed: boolean;
  view: MeterView;
  onHover: (day: PlanUsageDay) => void;
  onSelect?: (day: PlanUsageDay) => void;
}

const SparklineDayBar = ({
  day,
  idx,
  max,
  active,
  dimmed,
  view,
  onHover,
  onSelect,
}: DayBarProps) => {
  const value = day.value;
  const skipAnim = view.reducedMotion || value === null;
  return (
    <motion.button
      type="button"
      disabled={value === null}
      aria-label={
        value === null
          ? view.labels.dayNoData(day.label)
          : view.labels.dayValue(day.label, view.format(value, 0), view.unit)
      }
      initial={skipAnim ? false : { scaleY: 0 }}
      animate={{ scaleY: 1 }}
      transition={
        skipAnim
          ? { duration: 0 }
          : { duration: 0.48, delay: Math.min(0.4, idx * 0.016), ease: [0.22, 1, 0.36, 1] }
      }
      onMouseEnter={() => value !== null && onHover(day)}
      onFocus={() => value !== null && onHover(day)}
      onClick={() => onSelect?.(day)}
      style={{
        height: `${value === null ? 7 : Math.max(14, (value / max) * 100)}%`,
        transformOrigin: "bottom",
      }}
      className={cn(
        "flex-1 rounded-[2px] border-0 p-0 transition-all",
        dayBarStyleClass(value === null, active, dimmed),
      )}
    />
  );
};

const SparklineCaption = ({
  hoveredDay,
  avg,
  view,
}: {
  hoveredDay: PlanUsageDay | null;
  avg: number;
  view: MeterView;
}) => (
  <div className="flex items-center justify-between gap-2 text-[11px]">
    <span className="font-medium tracking-[0.04em] uppercase text-muted-foreground">
      {view.labels.dailyTrend}
    </span>
    <span className="text-muted-foreground">
      {hoveredDay && hoveredDay.value !== null ? (
        <>
          <strong className="font-medium text-foreground">{hoveredDay.label}</strong> ·{" "}
          {view.format(hoveredDay.value, 0)} {view.unit}
        </>
      ) : (
        view.labels.dailyAverage(view.format(avg, 0))
      )}
    </span>
  </div>
);

export const UsageDailySparkline = ({
  daily,
  hoveredDay,
  view,
  onHoverDay,
  onSelectDay,
}: {
  daily?: readonly PlanUsageDay[];
  hoveredDay: PlanUsageDay | null;
  view: MeterView;
  onHoverDay: (day: PlanUsageDay | null) => void;
  onSelectDay?: (day: PlanUsageDay) => void;
}) => {
  if (!daily || daily.length === 0) return null;
  const max = Math.max(1, ...daily.map((d) => d.value ?? 0));
  const hasHover = Boolean(hoveredDay && hoveredDay.value !== null);

  return (
    <div
      data-slot="usage-meter-daily"
      className="grid grid-cols-1 min-w-0 gap-2 border-t border-border/70 pt-3"
      onMouseLeave={() => onHoverDay(null)}
    >
      <SparklineCaption hoveredDay={hoveredDay} avg={computeDailyAverage(daily)} view={view} />
      <div className="flex h-8 items-end gap-[2px]">
        {daily.map((day, idx) => (
          <SparklineDayBar
            key={`${daily.length}-${day.label}-${idx}`}
            day={day}
            idx={idx}
            max={max}
            active={hoveredDay?.label === day.label}
            dimmed={hasHover && hoveredDay?.label !== day.label}
            view={view}
            onHover={onHoverDay}
            onSelect={onSelectDay}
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

const LimitProgressBar = ({ ratio, barColor }: { ratio: number | null; barColor: string }) =>
  ratio === null ? (
    <div
      aria-hidden="true"
      style={{
        backgroundImage:
          "repeating-linear-gradient(-45deg, var(--ui-border) 0 3px, transparent 3px 7px)",
      }}
      className="h-1.5 w-full rounded-full bg-muted/40"
    />
  ) : (
    <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-muted">
      <span
        style={{ width: `${Math.min(100, ratio * 100)}%`, backgroundColor: barColor }}
        className="absolute inset-y-0 left-0 rounded-full transition-[width] duration-(--ui-duration-slow)"
      />
    </div>
  );

const LimitCardItem = ({ limit, view }: { limit: PlanUsageLimit; view: MeterView }) => {
  const total = limit.total ?? null;
  const ratio = total === null ? null : total > 0 ? limit.used / total : 0;
  const state = ratio === null ? "ok" : computeUsageState(ratio, view.warnAt);
  const barColor = resolveLimitBarColor(state, view.surface);
  const decimals = limit.decimals ?? 0;
  const totalText =
    total === null
      ? view.labels.unlimited
      : `${view.format(total, decimals)}${limit.unit ? ` ${limit.unit}` : ""}`;

  return (
    <div className="grid min-w-0 gap-1">
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <span className="truncate">{limit.label}</span>
        {state !== "ok" && (
          <span
            title={state === "limit" ? view.labels.limitReached : view.labels.nearLimit}
            style={{ backgroundColor: barColor }}
            className="size-1.5 shrink-0 rounded-full"
          />
        )}
      </div>
      <p className="m-0 text-xs tabular-nums">
        <strong className="font-semibold text-foreground">
          {view.format(limit.used, decimals)}
        </strong>
        <span className="text-muted-foreground"> / {totalText}</span>
      </p>
      <LimitProgressBar ratio={ratio} barColor={barColor} />
    </div>
  );
};

export const UsageLimitsGrid = ({
  limits,
  view,
}: {
  limits?: readonly PlanUsageLimit[];
  view: MeterView;
}) => {
  if (!limits || limits.length === 0) return null;
  return (
    <div
      data-slot="usage-meter-limits"
      className="grid grid-cols-1 gap-3 border-t border-border/70 pt-3 @min-[24rem]/pum:grid-cols-3"
    >
      {limits.map((limit) => (
        <LimitCardItem key={limit.id ?? limit.label} limit={limit} view={view} />
      ))}
    </div>
  );
};
