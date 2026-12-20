"use client";

import { AnimatePresence, motion } from "motion/react";
import { formatMeterInt, type NormalizedUsageCategory } from "./plan-usage-meter.model.js";

function findSegmentCenterPct(items: readonly NormalizedUsageCategory[], label: string): number {
  let offset = 0;
  for (const item of items) {
    if (item.label === label) return Math.max(18, Math.min(82, offset + item.shareOfTotal / 2));
    offset += item.shareOfTotal;
  }
  return 50;
}

const StackedBarTooltip = ({
  hovered,
  centerPct,
  unit,
  reducedMotion,
}: {
  hovered: NormalizedUsageCategory;
  centerPct: number;
  unit: string;
  reducedMotion: boolean;
}) => (
  <motion.div
    data-slot="usage-meter-tooltip"
    initial={reducedMotion ? false : { opacity: 0, y: 4 }}
    animate={{ opacity: 1, y: 0, left: `${centerPct}%` }}
    exit={reducedMotion ? undefined : { opacity: 0, y: 4 }}
    transition={reducedMotion ? { duration: 0 } : { duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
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
      {formatMeterInt(hovered.value)} {unit} · {hovered.shareOfUsed}%
    </div>
  </motion.div>
);

interface StackedBarTrackProps {
  items: readonly NormalizedUsageCategory[];
  unit: string;
  activeCat: string | null;
  onHoverCat: (label: string | null) => void;
  reducedMotion: boolean;
}

export const StackedBarTrack = ({
  items,
  unit,
  activeCat,
  onHoverCat,
  reducedMotion,
}: StackedBarTrackProps) => {
  const hovered = items.find((i) => i.label === activeCat);
  const centerPct = hovered ? findSegmentCenterPct(items, hovered.label) : 50;
  return (
    <div className="relative">
      <div className="flex h-2 w-full gap-0.5 overflow-hidden rounded-full bg-muted group-data-[surface=classic]/pum:h-2.5">
        {items.map((item) => (
          <motion.button
            key={item.label}
            type="button"
            aria-label={`${item.label} ${formatMeterInt(item.value)} ${unit} (${item.shareOfUsed}%)`}
            initial={false}
            animate={{ width: `${item.shareOfTotal}%` }}
            transition={
              reducedMotion ? { duration: 0 } : { duration: 0.45, ease: [0.22, 1, 0.36, 1] }
            }
            onMouseEnter={() => onHoverCat(item.label)}
            onFocus={() => onHoverCat(item.label)}
            style={{
              backgroundColor: item.color,
              opacity: activeCat && activeCat !== item.label ? 0.35 : 1,
            }}
            className="h-full cursor-pointer border-0 p-0 transition-opacity first:rounded-l-full last:rounded-r-full"
          />
        ))}
      </div>
      <AnimatePresence>
        {hovered && (
          <StackedBarTooltip
            hovered={hovered}
            centerPct={centerPct}
            unit={unit}
            reducedMotion={reducedMotion}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
