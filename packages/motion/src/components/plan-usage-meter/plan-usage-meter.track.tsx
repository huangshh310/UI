"use client";

import { AnimatePresence, motion } from "motion/react";
import type { MeterView, NormalizedUsageCategory } from "./plan-usage-meter.model.js";
import type { PlanUsageCategory } from "./plan-usage-meter.types.js";

function findSegmentCenterPct(items: readonly NormalizedUsageCategory[], key: string): number {
  let offset = 0;
  for (const item of items) {
    if (item.key === key) return Math.max(18, Math.min(82, offset + item.shareOfTotal / 2));
    offset += item.shareOfTotal;
  }
  return 50;
}

const StackedBarTooltip = ({
  hovered,
  centerPct,
  view,
}: {
  hovered: NormalizedUsageCategory;
  centerPct: number;
  view: MeterView;
}) => (
  <motion.div
    data-slot="usage-meter-tooltip"
    initial={view.reducedMotion ? false : { opacity: 0, y: 4 }}
    animate={{ opacity: 1, y: 0, left: `${centerPct}%` }}
    exit={view.reducedMotion ? undefined : { opacity: 0, y: 4 }}
    transition={view.reducedMotion ? { duration: 0 } : { duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
    className="pointer-events-none absolute -top-12 z-10 -translate-x-1/2 whitespace-nowrap rounded-lg border border-border/80 bg-popover px-2.5 py-1.5 text-[11px] text-popover-foreground shadow-md"
  >
    <div className="flex items-center gap-1.5 font-medium text-foreground">
      <span
        aria-hidden="true"
        style={{ backgroundColor: hovered.color }}
        className="size-1.5 rounded-full"
      />
      <span>{hovered.label}</span>
    </div>
    <div className="text-muted-foreground tabular-nums">
      {view.format(hovered.value, 0)} {view.unit} · {hovered.shareOfUsed}%
    </div>
  </motion.div>
);

interface StackedBarTrackProps {
  items: readonly NormalizedUsageCategory[];
  activeCat: string | null;
  view: MeterView;
  onHoverCat: (key: string | null) => void;
  onSelect?: (category: PlanUsageCategory) => void;
}

export const StackedBarTrack = ({
  items,
  activeCat,
  view,
  onHoverCat,
  onSelect,
}: StackedBarTrackProps) => {
  const hovered = items.find((item) => item.key === activeCat);
  const centerPct = hovered ? findSegmentCenterPct(items, hovered.key) : 50;
  return (
    <div data-slot="usage-meter-track" className="relative">
      <div className="flex h-2 w-full gap-0.5 overflow-hidden rounded-full bg-muted group-data-[surface=classic]/pum:h-2.5">
        {items.map((item) => (
          <motion.button
            key={item.key}
            type="button"
            aria-label={`${item.label} ${view.format(item.value, 0)} ${view.unit} (${item.shareOfUsed}%)`}
            initial={false}
            animate={{ width: `${item.shareOfTotal}%` }}
            transition={
              view.reducedMotion ? { duration: 0 } : { duration: 0.45, ease: [0.22, 1, 0.36, 1] }
            }
            onMouseEnter={() => onHoverCat(item.key)}
            onFocus={() => onHoverCat(item.key)}
            onClick={() => onSelect?.(item.source)}
            style={{
              backgroundColor: item.color,
              opacity: activeCat && activeCat !== item.key ? 0.35 : 1,
            }}
            className="h-full cursor-pointer border-0 p-0 transition-opacity first:rounded-l-full last:rounded-r-full"
          />
        ))}
      </div>
      <AnimatePresence>
        {hovered && <StackedBarTooltip hovered={hovered} centerPct={centerPct} view={view} />}
      </AnimatePresence>
    </div>
  );
};
