"use client";

import { useMemo } from "react";
import { normalizeBreakdown, type NormalizedBreakdownItem } from "./metering-chart.a-math.js";
import type { MeteringDay } from "./metering-chart.types.js";
import {
  mcBreakdownFill,
  mcBreakdownTrack,
  mcTooltipCard,
  mcTooltipDivider,
  mcTooltipPill,
} from "./metering-chart.variants.js";

const BreakdownRow = ({ item }: { item: NormalizedBreakdownItem }) => (
  <li data-slot="metering-chart-breakdown-row" className="flex items-center gap-2 text-[11px]">
    <span className="inline-flex size-3 shrink-0 items-center justify-center">
      {item.logo ?? (
        <span
          aria-hidden="true"
          className="size-1.5 rounded-full bg-background/45 dark:bg-muted-foreground"
        />
      )}
    </span>
    <span className="min-w-0 flex-1 truncate">{item.label}</span>
    <span className={mcBreakdownTrack} aria-hidden="true">
      <span className={mcBreakdownFill} style={{ width: `${item.pct}%` }} />
    </span>
    <span className="w-7 shrink-0 text-right tabular-nums opacity-80">{item.pct}%</span>
  </li>
);

interface TooltipBaseProps {
  day: MeteringDay;
  centerPct: number;
  isLiveBar: boolean;
  badgeText: string;
  format: (n: number) => string;
}

const TooltipPill = ({ day, centerPct, isLiveBar, badgeText, format }: TooltipBaseProps) => (
  <output
    aria-live="polite"
    data-slot="metering-chart-tooltip"
    data-variant="pill"
    className={mcTooltipPill}
    style={{
      left: `${Math.min(86, Math.max(14, centerPct))}%`,
      transform: "translate(-50%, -25%)",
    }}
  >
    <span className="font-semibold tabular-nums">{format(day.value)}</span>
    <span className="opacity-70">{day.label}</span>
    {isLiveBar && <span className="text-[10px] font-medium text-[#ff6bb5]">{badgeText}</span>}
  </output>
);

const TooltipBreakdown = ({
  day,
  centerPct,
  isLiveBar,
  badgeText,
  format,
  parts,
}: TooltipBaseProps & { parts: readonly NormalizedBreakdownItem[] }) => {
  const flipLeft = centerPct > 55;
  const posStyle = flipLeft
    ? { right: `${Math.max(0, 100 - centerPct)}%`, transform: "translateX(-10px)" }
    : { left: `${Math.max(0, centerPct)}%`, transform: "translateX(10px)" };

  return (
    <output
      aria-live="polite"
      data-slot="metering-chart-tooltip"
      data-variant="breakdown"
      data-side={flipLeft ? "left" : "right"}
      className={mcTooltipCard}
      style={posStyle}
    >
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-[13px] font-semibold tabular-nums">{format(day.value)}</span>
        <span className="flex items-center gap-1.5 text-[11px] opacity-75">
          <span>{day.label}</span>
          {isLiveBar && <span className="font-medium text-[#ff6bb5]">{badgeText}</span>}
        </span>
      </div>
      <div className={mcTooltipDivider} />
      <ul className="m-0 list-none space-y-1.5 p-0">
        {parts.map((item) => (
          <BreakdownRow key={item.isOther ? "__other__" : item.label} item={item} />
        ))}
      </ul>
    </output>
  );
};

export interface MeteringTooltipProps {
  day: MeteringDay;
  index: number;
  total: number;
  isLiveBar: boolean;
  badgeText: string;
  format: (n: number) => string;
  breakdownLimit: number;
  otherLabel: string;
}

export function MeteringTooltip(p: MeteringTooltipProps) {
  const parts = useMemo(
    () => normalizeBreakdown(p.day.breakdown, p.breakdownLimit, p.otherLabel),
    [p.day.breakdown, p.breakdownLimit, p.otherLabel],
  );
  const centerPct = ((p.index + 0.5) / Math.max(1, p.total)) * 100;
  if (parts.length === 0) {
    return (
      <TooltipPill
        day={p.day}
        centerPct={centerPct}
        isLiveBar={p.isLiveBar}
        badgeText={p.badgeText}
        format={p.format}
      />
    );
  }
  return (
    <TooltipBreakdown
      day={p.day}
      centerPct={centerPct}
      isLiveBar={p.isLiveBar}
      badgeText={p.badgeText}
      format={p.format}
      parts={parts}
    />
  );
}
