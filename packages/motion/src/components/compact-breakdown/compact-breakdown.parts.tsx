"use client";

import { cn } from "@matt-ui/utils";
import { motion } from "motion/react";
import { useId, type KeyboardEvent } from "react";
import type { NormalizedBreakdownItem } from "./compact-breakdown.model.js";
import type {
  CompactBreakdownItem,
  CompactBreakdownPeriod,
  CompactBreakdownSurface,
} from "./compact-breakdown.types.js";
import { cbSwitchBtn, cbSwitchWrap } from "./compact-breakdown.variants.js";

function resolveNextPeriod(
  periods: readonly CompactBreakdownPeriod[],
  activeId: string,
  key: string,
): string | null {
  const idx = periods.findIndex((p) => p.id === activeId);
  if (idx === -1) return null;
  const targetIdx: Record<string, number> = {
    ArrowRight: (idx + 1) % periods.length,
    ArrowLeft: (idx - 1 + periods.length) % periods.length,
    Home: 0,
    End: periods.length - 1,
  };
  const next = targetIdx[key];
  return next === undefined ? null : (periods[next]?.id ?? null);
}

interface PeriodSwitchProps {
  periods: readonly CompactBreakdownPeriod[];
  legend: string;
  activeId: string;
  surface: CompactBreakdownSurface;
  reduced: boolean;
  onSelect: (id: string) => void;
}

export function PeriodSwitch({
  periods,
  legend,
  activeId,
  surface,
  reduced,
  onSelect,
}: PeriodSwitchProps) {
  const pillId = useId();
  const handleKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const next = resolveNextPeriod(periods, activeId, e.key);
    if (next) {
      e.preventDefault();
      onSelect(next);
    }
  };
  const pillCls = surface === "classic" ? "bg-card shadow-2xs" : "bg-muted/85";
  const pillTrans = reduced
    ? { duration: 0 }
    : { duration: 0.22, ease: [0.22, 1, 0.36, 1] as const };

  return (
    <fieldset className={cbSwitchWrap}>
      <legend className="sr-only">{legend}</legend>
      {periods.map((period) => {
        const active = period.id === activeId;
        return (
          <button
            aria-pressed={active}
            className={cbSwitchBtn}
            data-active={active}
            key={period.id}
            onClick={() => onSelect(period.id)}
            onKeyDown={handleKey}
            type="button"
          >
            {active ? (
              <motion.span
                aria-hidden="true"
                className={cn("pointer-events-none absolute inset-0 rounded-[inherit]", pillCls)}
                layoutId={reduced ? undefined : pillId}
                transition={pillTrans}
              />
            ) : null}
            <span className="relative z-[1]">{period.label}</span>
          </button>
        );
      })}
    </fieldset>
  );
}

function getSegmentRadius(classic: boolean, isFirst: boolean, isLast: boolean) {
  return cn(
    classic ? "rounded-[2.5px]" : "rounded-[1.5px]",
    isFirst && (classic ? "rounded-l-[4px]" : "rounded-l-[3px]"),
    isLast && (classic ? "rounded-r-[4px]" : "rounded-r-[3px]"),
  );
}

function StackedBarSegment({
  item,
  classic,
  isFirst,
  isLast,
  isActive,
  isDimmed,
  reduced,
  onHover,
}: {
  item: NormalizedBreakdownItem;
  classic: boolean;
  isFirst: boolean;
  isLast: boolean;
  isActive: boolean;
  isDimmed: boolean;
  reduced: boolean;
  onHover: (key: string | null) => void;
}) {
  const dimmedOpacity = classic ? 0.25 : 0.3;
  return (
    <motion.div
      animate={{ opacity: isDimmed ? dimmedOpacity : 1, scaleY: isActive ? 1.5 : 1 }}
      className={cn(
        "h-full min-w-[3px] cursor-pointer",
        getSegmentRadius(classic, isFirst, isLast),
      )}
      layout={!reduced}
      onMouseEnter={() => onHover(item.key)}
      onMouseLeave={() => onHover(null)}
      style={{ backgroundColor: item.color, flexBasis: 0, flexGrow: Math.max(0.01, item.value) }}
      transition={reduced ? { duration: 0 } : { duration: 0.22, ease: "easeOut" }}
    />
  );
}

export function BreakdownStackedBar({
  items,
  activeKey,
  surface,
  reduced,
  onHover,
}: {
  items: readonly NormalizedBreakdownItem[];
  activeKey: string | null;
  surface: CompactBreakdownSurface;
  reduced: boolean;
  onHover: (key: string | null) => void;
}) {
  const classic = surface === "classic";
  return (
    <div
      aria-hidden="true"
      data-slot="compact-breakdown-bar"
      className={cn("mt-4 flex w-full items-center gap-0.5", classic ? "h-2" : "h-1.5")}
    >
      {items.map((item, idx) => (
        <StackedBarSegment
          classic={classic}
          isActive={activeKey === item.key}
          isDimmed={activeKey !== null && activeKey !== item.key}
          isFirst={idx === 0}
          isLast={idx === items.length - 1}
          item={item}
          key={item.key}
          onHover={onHover}
          reduced={reduced}
        />
      ))}
    </div>
  );
}

interface RankedListRowProps {
  item: NormalizedBreakdownItem;
  isActive: boolean;
  isDimmed: boolean;
  format: (v: number) => string;
  reduced: boolean;
  onHover: (key: string | null) => void;
  onSelect?: (item: CompactBreakdownItem) => void;
}

function RankedListRow(props: RankedListRowProps) {
  const { item, isActive, isDimmed, format, reduced, onHover, onSelect } = props;
  return (
    <motion.li
      layout={reduced ? false : "position"}
      transition={reduced ? { duration: 0 } : { duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
    >
      <button
        className={cn(
          "m-0 -mx-2 flex h-8 w-[calc(100%+1rem)] cursor-pointer appearance-none items-center gap-2.5 rounded-md border-0 bg-transparent px-2 text-left font-sans text-[13px] transition-opacity duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
          isActive && "bg-muted/65",
          isDimmed && "opacity-45",
        )}
        data-slot="compact-breakdown-row"
        onBlur={() => onHover(null)}
        onClick={onSelect ? () => onSelect(item.source) : undefined}
        onFocus={() => onHover(item.key)}
        onMouseEnter={() => onHover(item.key)}
        onMouseLeave={() => onHover(null)}
        type="button"
      >
        <span
          aria-hidden="true"
          className="size-2 shrink-0 rounded-[2px]"
          style={{ backgroundColor: item.color }}
        />
        <span className="min-w-0 flex-1 truncate text-card-foreground">{item.label}</span>
        <span className="shrink-0 font-medium tabular-nums text-card-foreground">
          {format(item.value)}
        </span>
        <span className="hidden w-9 shrink-0 text-right text-xs tabular-nums text-muted-foreground @min-[16rem]/cb:inline">
          {item.share}%
        </span>
      </button>
    </motion.li>
  );
}

export function BreakdownRankedList({
  items,
  activeKey,
  format,
  reduced,
  onHover,
  onSelect,
}: {
  items: readonly NormalizedBreakdownItem[];
  activeKey: string | null;
  format: (v: number) => string;
  reduced: boolean;
  onHover: (key: string | null) => void;
  onSelect?: (item: CompactBreakdownItem) => void;
}) {
  return (
    <ul className="m-0 mt-2.5 flex list-none flex-col p-0" data-slot="compact-breakdown-list">
      {items.map((item) => (
        <RankedListRow
          format={format}
          isActive={activeKey === item.key}
          isDimmed={activeKey !== null && activeKey !== item.key}
          item={item}
          key={item.key}
          onHover={onHover}
          onSelect={onSelect}
          reduced={reduced}
        />
      ))}
    </ul>
  );
}
