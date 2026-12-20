"use client";

import { cn } from "@matt-ui/utils";
import { animate } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { MeterView, NormalizedUsageCategory } from "./plan-usage-meter.model.js";
import { StackedBarTrack } from "./plan-usage-meter.track.js";
import type { PlanUsageCategory, PlanUsageState } from "./plan-usage-meter.types.js";
import { pumCtaOk, pumCtaUrgent, pumFooter, pumUsedValue } from "./plan-usage-meter.variants.js";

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

const CategoryLegendList = ({
  items,
  activeCat,
  view,
  onHoverCat,
  onSelect,
}: {
  items: readonly NormalizedUsageCategory[];
  activeCat: string | null;
  view: MeterView;
  onHoverCat: (key: string | null) => void;
  onSelect?: (category: PlanUsageCategory) => void;
}) => (
  <ul data-slot="usage-meter-legend" className="m-0 grid list-none gap-1 p-0">
    {items.map((item) => (
      <li key={item.key}>
        <button
          type="button"
          onMouseEnter={() => onHoverCat(item.key)}
          onFocus={() => onHoverCat(item.key)}
          onClick={() => onSelect?.(item.source)}
          className={cn(
            "flex w-full cursor-pointer items-center justify-between gap-2 rounded-md border-0 bg-transparent px-1 py-0.5 text-xs transition-opacity",
            activeCat && activeCat !== item.key && "opacity-40",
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
            <strong className="font-medium text-foreground">{view.format(item.value, 0)}</strong>{" "}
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
  state: PlanUsageState;
  activeCat: string | null;
  view: MeterView;
  onHoverCat: (key: string | null) => void;
  onSelectCategory?: (category: PlanUsageCategory) => void;
}

export const UsageStackedMeter = (p: StackedMeterProps) => {
  const shownUsed = useTweenMeterNumber(p.usedSum, p.view.reducedMotion);
  const shownPct = useTweenMeterNumber(p.pct, p.view.reducedMotion);
  return (
    <div className="grid grid-cols-1 min-w-0 gap-2.5" onMouseLeave={() => p.onHoverCat(null)}>
      <div className="flex items-baseline justify-between gap-2">
        <p className="m-0 flex flex-wrap items-baseline gap-1.5">
          <strong className={pumUsedValue}>{p.view.format(Math.round(shownUsed), 0)}</strong>
          <span className="text-xs text-muted-foreground">
            / {p.view.format(p.total, 0)} {p.view.unit}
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
        activeCat={p.activeCat}
        view={p.view}
        onHoverCat={p.onHoverCat}
        onSelect={p.onSelectCategory}
      />
      <CategoryLegendList
        items={p.items}
        activeCat={p.activeCat}
        view={p.view}
        onHoverCat={p.onHoverCat}
        onSelect={p.onSelectCategory}
      />
    </div>
  );
};

export const UsageMeterFooter = ({
  remaining,
  state,
  view,
  onUpgrade,
}: {
  remaining: number;
  state: PlanUsageState;
  view: MeterView;
  onUpgrade?: (state: PlanUsageState) => void;
}) => {
  const shownRemaining = useTweenMeterNumber(remaining, view.reducedMotion);
  return (
    <div data-slot="usage-meter-footer" className={pumFooter}>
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
            ? view.labels.limitReached
            : view.labels.remaining(view.format(Math.round(shownRemaining), 0), view.unit)}
        </span>
      </span>
      {onUpgrade && (
        <button
          type="button"
          onClick={() => onUpgrade(state)}
          className={state === "ok" ? pumCtaOk : pumCtaUrgent}
        >
          {state === "ok" ? view.labels.upgrade : view.labels.topUp}
        </button>
      )}
    </div>
  );
};
