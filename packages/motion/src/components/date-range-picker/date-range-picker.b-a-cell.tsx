"use client";

import { cn } from "@matt-ui/utils";
import type { KeyboardEvent } from "react";
import {
  clampDate,
  formatDateFull,
  getNavigationTarget,
  isBetweenInclusive,
  isOutOfBounds,
  isSameDay,
  toDateKey,
} from "./date-range-picker.a-date.js";
import type { DateRange } from "./date-range-picker.types.js";
import { drpDayBtn } from "./date-range-picker.variants.js";

export interface DayVisualContext {
  activeRange: DateRange;
  isPreview: boolean;
  pendingStart: Date | null;
  compareRange: DateRange | null;
  today: Date;
  min?: Date;
  max?: Date;
  focusKey: string;
  todayLabel: string;
  weekStartsOn: 0 | 1;
  onSelectDate: (date: Date) => void;
  onHoverDate: (date: Date | null) => void;
  onFocusDate: (date: Date) => void;
}

interface StripState {
  active: boolean;
  roundLeft: boolean;
  roundRight: boolean;
}

interface DayCellMeta {
  key: string;
  label: string;
  isDisabled: boolean;
  isToday: boolean;
  isEndpoint: boolean;
  preview: boolean;
  compareEdge: boolean;
  main: StripState;
  cmp: StripState;
}

function getStripState(
  day: Date,
  range: DateRange | null,
  col: number,
  lastDate: number,
  allowSingle: boolean,
): StripState {
  if (!range || (!allowSingle && isSameDay(range.start, range.end))) {
    return { active: false, roundLeft: false, roundRight: false };
  }
  const active = isBetweenInclusive(day, range.start, range.end);
  const roundLeft = isSameDay(day, range.start) || col === 0 || day.getDate() === 1;
  const roundRight = isSameDay(day, range.end) || col === 6 || day.getDate() === lastDate;
  return { active, roundLeft, roundRight };
}

function isDayEndpoint(day: Date, ctx: DayVisualContext): boolean {
  if (ctx.pendingStart) return isSameDay(day, ctx.pendingStart);
  return isSameDay(day, ctx.activeRange.start) || isSameDay(day, ctx.activeRange.end);
}

function isCompareEdge(day: Date, compareRange: DateRange | null, isEndpoint: boolean): boolean {
  if (isEndpoint || !compareRange) return false;
  return isSameDay(day, compareRange.start) || isSameDay(day, compareRange.end);
}

function getDayTone(isEndpoint: boolean, isToday: boolean): string {
  if (isEndpoint) return "bg-primary font-medium text-primary-foreground";
  if (isToday) return "font-medium text-signal hover:bg-foreground/[0.08]";
  return "text-foreground hover:bg-foreground/[0.08]";
}

function resolveDayCellMeta(
  day: Date,
  col: number,
  lastDate: number,
  ctx: DayVisualContext,
): DayCellMeta {
  const isToday = isSameDay(day, ctx.today);
  const isEndpoint = isDayEndpoint(day, ctx);
  const main = getStripState(day, ctx.activeRange, col, lastDate, false);
  const cmp = getStripState(day, ctx.compareRange, col, lastDate, true);
  return {
    key: toDateKey(day),
    label: isToday ? `${formatDateFull(day)}（${ctx.todayLabel}）` : formatDateFull(day),
    isDisabled: isOutOfBounds(day, ctx.min, ctx.max),
    isToday,
    isEndpoint,
    preview: ctx.isPreview && main.active,
    compareEdge: isCompareEdge(day, ctx.compareRange, isEndpoint),
    main,
    cmp,
  };
}

function DayStrips({ meta }: { meta: DayCellMeta }) {
  const mainBg = meta.preview ? "bg-foreground/[0.04]" : "bg-foreground/[0.06]";
  return (
    <>
      {meta.cmp.active && (
        <span
          aria-hidden="true"
          data-compare-range="true"
          className={cn(
            "pointer-events-none absolute inset-y-[2px] inset-x-0 bg-signal/[0.09]",
            meta.cmp.roundLeft && "rounded-l-md",
            meta.cmp.roundRight && "rounded-r-md",
          )}
        />
      )}
      {meta.main.active && (
        <span
          aria-hidden="true"
          data-preview={meta.preview ? "true" : undefined}
          className={cn(
            "pointer-events-none absolute inset-y-[2px] inset-x-0",
            mainBg,
            meta.main.roundLeft && "rounded-l-md",
            meta.main.roundRight && "rounded-r-md",
          )}
        />
      )}
      {meta.compareEdge && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-[2px] rounded-md ring-1 ring-inset ring-signal/40"
        />
      )}
    </>
  );
}

function DayButton({ day, meta, ctx }: { day: Date; meta: DayCellMeta; ctx: DayVisualContext }) {
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const next = getNavigationTarget(event.key, day, ctx.weekStartsOn);
    if (!next) return;
    event.preventDefault();
    ctx.onFocusDate(clampDate(next, ctx.min, ctx.max));
  };
  const onHover = () => {
    if (!meta.isDisabled) ctx.onHoverDate(day);
  };
  return (
    <button
      type="button"
      disabled={meta.isDisabled}
      tabIndex={meta.key === ctx.focusKey ? 0 : -1}
      aria-label={meta.label}
      aria-current={meta.isToday ? "date" : undefined}
      aria-pressed={meta.isEndpoint}
      data-date={meta.key}
      data-selected={meta.isEndpoint ? "true" : undefined}
      data-in-range={meta.main.active ? "true" : undefined}
      data-in-preview={meta.preview ? "true" : undefined}
      data-in-compare={meta.cmp.active ? "true" : undefined}
      onClick={() => ctx.onSelectDate(day)}
      onMouseEnter={onHover}
      onFocus={onHover}
      onKeyDown={onKeyDown}
      className={cn(drpDayBtn, getDayTone(meta.isEndpoint, meta.isToday))}
    >
      <span>{day.getDate()}</span>
      {meta.isToday && (
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute bottom-[3px] left-1/2 size-1 -translate-x-1/2 rounded-full",
            meta.isEndpoint ? "bg-primary-foreground" : "bg-signal",
          )}
        />
      )}
    </button>
  );
}

export function DayCell({
  day,
  col,
  lastDate,
  ctx,
}: {
  day: Date;
  col: number;
  lastDate: number;
  ctx: DayVisualContext;
}) {
  const meta = resolveDayCellMeta(day, col, lastDate, ctx);
  return (
    <td className="relative h-8 w-8 p-0 text-center">
      <DayStrips meta={meta} />
      <DayButton day={day} meta={meta} ctx={ctx} />
    </td>
  );
}
