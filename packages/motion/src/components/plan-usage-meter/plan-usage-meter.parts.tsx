"use client";

import { cn } from "@matt-ui/utils";
import { animate, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { formatMeterInt, type NormalizedUsageCategory } from "./plan-usage-meter.model.js";
import { StackedBarTrack } from "./plan-usage-meter.track.js";
import type { PlanUsagePeriod, PlanUsageState } from "./plan-usage-meter.types.js";
import {
  pumCtaOk,
  pumCtaUrgent,
  pumFooter,
  pumSwitchBtn,
  pumSwitchWrap,
} from "./plan-usage-meter.variants.js";

const PCT_BADGE_CLASSES: Record<PlanUsageState, string> = {
  ok: "bg-muted text-foreground group-data-[surface=classic]/pum:bg-transparent group-data-[surface=classic]/pum:px-0",
  warn: "bg-(--ui-context-tools)/20 text-foreground",
  limit: "bg-destructive text-destructive-foreground",
};

function useTweenMeterNumber(target: number, reducedMotion: boolean): number {
  const [val, setVal] = useState(target);
  const prevRef = useRef(target);
  useEffect(() => {
    const from = prevRef.current;
    prevRef.current = target;
    if (reducedMotion || Math.abs(target - from) < 1e-4) {
      setVal(target);
      return;
    }
    const ctrl = animate(from, target, {
      duration: 0.45,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setVal(latest),
    });
    return () => ctrl.stop();
  }, [target, reducedMotion]);
  return val;
}

const PeriodSwitchGroup = ({
  periods,
  activePeriod,
  layoutId,
  reducedMotion,
  onSelectPeriod,
}: {
  periods: readonly PlanUsagePeriod[];
  activePeriod: string;
  layoutId: string;
  reducedMotion: boolean;
  onSelectPeriod: (id: string) => void;
}) => (
  <fieldset aria-label="统计周期" className={pumSwitchWrap}>
    {periods.map((p) => {
      const active = p.id === activePeriod;
      return (
        <button
          key={p.id}
          type="button"
          aria-pressed={active}
          data-active={active}
          onClick={() => onSelectPeriod(p.id)}
          className={pumSwitchBtn}
        >
          {active && (
            <motion.span
              layoutId={reducedMotion ? undefined : layoutId}
              transition={
                reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 520, damping: 36 }
              }
              className="absolute inset-0 rounded-md bg-card shadow-2xs group-data-[surface=classic]/pum:rounded-full"
            />
          )}
          <span className="relative z-10">{p.label}</span>
        </button>
      );
    })}
  </fieldset>
);

export const UsageMeterHeader = ({
  title,
  plan,
  resetInfo,
  periods,
  activePeriod,
  layoutId,
  reducedMotion,
  onSelectPeriod,
}: {
  title: string;
  plan?: string;
  resetInfo: { short: string; full: string } | null;
  periods?: readonly PlanUsagePeriod[];
  activePeriod: string;
  layoutId: string;
  reducedMotion: boolean;
  onSelectPeriod: (id: string) => void;
}) => (
  <div className="flex flex-wrap items-start justify-between gap-2">
    <div className="min-w-0">
      <p className="m-0 truncate text-sm font-semibold text-foreground">{title}</p>
      {(plan || resetInfo) && (
        <p title={resetInfo?.full} className="m-0 mt-0.5 truncate text-xs text-muted-foreground">
          {[plan, resetInfo?.short].filter(Boolean).join(" · ")}
        </p>
      )}
    </div>
    {periods && periods.length > 0 && (
      <PeriodSwitchGroup
        periods={periods}
        activePeriod={activePeriod}
        layoutId={layoutId}
        reducedMotion={reducedMotion}
        onSelectPeriod={onSelectPeriod}
      />
    )}
  </div>
);

const CategoryLegendList = ({
  items,
  activeCat,
  onHoverCat,
}: {
  items: readonly NormalizedUsageCategory[];
  activeCat: string | null;
  onHoverCat: (label: string | null) => void;
}) => (
  <ul className="m-0 grid list-none gap-1 p-0">
    {items.map((item) => (
      <li key={item.label}>
        <button
          type="button"
          onMouseEnter={() => onHoverCat(item.label)}
          onFocus={() => onHoverCat(item.label)}
          className={cn(
            "flex w-full cursor-pointer items-center justify-between gap-2 rounded-md border-0 bg-transparent px-1 py-0.5 text-xs transition-opacity",
            activeCat && activeCat !== item.label && "opacity-40",
          )}
        >
          <span className="flex min-w-0 items-center gap-2">
            <span
              aria-hidden="true"
              style={{ backgroundColor: item.color }}
              className="size-2 shrink-0 rounded-[2px]"
            />
            <span className="truncate text-foreground">{item.label}</span>
          </span>{" "}
          <span className="flex shrink-0 items-center gap-3 tabular-nums">
            <strong className="font-medium text-foreground">{formatMeterInt(item.value)}</strong>{" "}
            <span className="w-8 text-right text-muted-foreground">{item.shareOfUsed}%</span>
          </span>
        </button>
      </li>
    ))}
  </ul>
);

interface StackedMeterProps {
  items: readonly NormalizedUsageCategory[];
  usedSum: number;
  total: number;
  pct: number;
  unit: string;
  state: PlanUsageState;
  activeCat: string | null;
  onHoverCat: (label: string | null) => void;
  reducedMotion: boolean;
}

export const UsageStackedMeter = (p: StackedMeterProps) => {
  const shownUsed = useTweenMeterNumber(p.usedSum, p.reducedMotion);
  const shownPct = useTweenMeterNumber(p.pct, p.reducedMotion);
  return (
    <div className="grid grid-cols-1 min-w-0 gap-2.5" onMouseLeave={() => p.onHoverCat(null)}>
      <div className="flex items-baseline justify-between gap-2">
        <p className="m-0 flex flex-wrap items-baseline gap-1.5">
          <strong className="text-2xl leading-none font-semibold tracking-tight text-foreground">
            {formatMeterInt(Math.round(shownUsed))}
          </strong>
          <span className="text-xs text-muted-foreground">
            / {formatMeterInt(p.total)} {p.unit}
          </span>
        </p>
        <span
          data-slot="usage-meter-pct"
          data-state={p.state}
          className={cn(
            "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium",
            PCT_BADGE_CLASSES[p.state],
          )}
        >
          {p.state !== "ok" && (
            <span
              aria-hidden="true"
              className={cn(
                "size-1.5 rounded-full",
                p.state === "warn" ? "bg-(--ui-context-tools)" : "bg-current",
              )}
            />
          )}
          <span>{Math.round(shownPct)}%</span>
        </span>
      </div>
      <StackedBarTrack
        items={p.items}
        unit={p.unit}
        activeCat={p.activeCat}
        onHoverCat={p.onHoverCat}
        reducedMotion={p.reducedMotion}
      />
      <CategoryLegendList items={p.items} activeCat={p.activeCat} onHoverCat={p.onHoverCat} />
    </div>
  );
};

export const UsageMeterFooter = ({
  remaining,
  unit,
  state,
  upgradeLabel,
  topUpLabel,
  reducedMotion,
  onUpgrade,
}: {
  remaining: number;
  unit: string;
  state: PlanUsageState;
  upgradeLabel: string;
  topUpLabel: string;
  reducedMotion: boolean;
  onUpgrade?: (state: PlanUsageState) => void;
}) => {
  const shownRemaining = useTweenMeterNumber(remaining, reducedMotion);
  return (
    <div className={pumFooter}>
      <span
        className={cn(
          "inline-flex items-center gap-1.5",
          state === "limit" ? "font-medium text-destructive" : "text-muted-foreground",
        )}
      >
        {state === "limit" && (
          <span aria-hidden="true" className="size-1.5 rounded-full bg-destructive" />
        )}
        <span>
          {state === "limit"
            ? "已达上限"
            : `剩余 ${formatMeterInt(Math.round(shownRemaining))} ${unit}`}
        </span>
      </span>
      {onUpgrade && (
        <button
          type="button"
          onClick={() => onUpgrade(state)}
          className={state === "ok" ? pumCtaOk : pumCtaUrgent}
        >
          {state === "ok" ? upgradeLabel : topUpLabel}
        </button>
      )}
    </div>
  );
};
