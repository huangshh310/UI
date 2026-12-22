"use client";

import { cn } from "@matt-ui/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { type KeyboardEvent, useState } from "react";
import {
  buildCalendarGrid,
  formatFullDateAria,
  isValidIsoDate,
  parseIsoDate,
  shiftCalendarDay,
  shiftCalendarMonth,
  toIsoDate,
} from "./billing-schedule.model.js";
import type { BillingScheduleLabels } from "./billing-schedule.types.js";

const DAY_DELTAS: Record<string, number> = {
  ArrowLeft: -1,
  ArrowRight: 1,
  ArrowUp: -7,
  ArrowDown: 7,
};

function nextIsoFromCalendarKey(iso: string, key: string, shift: boolean): string | null {
  if (Object.hasOwn(DAY_DELTAS, key)) return shiftCalendarDay(iso, DAY_DELTAS[key]!);
  if (key === "PageUp") return shiftCalendarMonth(iso, shift ? -12 : -1);
  if (key === "PageDown") return shiftCalendarMonth(iso, shift ? 12 : 1);
  if (key === "Home" || key === "End") {
    const { y, m, d } = parseIsoDate(iso);
    const dow = (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7;
    return shiftCalendarDay(iso, key === "Home" ? -dow : 6 - dow);
  }
  return null;
}

function CalendarHeader({
  viewY,
  viewM,
  labels,
  onPrev,
  onNext,
}: {
  viewY: number;
  viewM: number;
  labels: BillingScheduleLabels;
  onPrev: () => void;
  onNext: () => void;
}) {
  const navBtn =
    "m-0 inline-flex size-6 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";
  return (
    <div className="mb-2 flex items-center justify-between px-1">
      <span className="text-xs font-semibold tabular-nums text-foreground">
        {labels.calendarMonth(viewY, viewM)}
      </span>
      <div className="flex items-center gap-0.5">
        <button aria-label={labels.prevMonth} className={navBtn} onClick={onPrev} type="button">
          <ChevronLeft aria-hidden="true" className="size-3.5" />
        </button>
        <button aria-label={labels.nextMonth} className={navBtn} onClick={onNext} type="button">
          <ChevronRight aria-hidden="true" className="size-3.5" />
        </button>
      </div>
    </div>
  );
}

function CalendarDaysGrid({
  viewY,
  viewM,
  value,
  focusedIso,
  onCellKeyDown,
  onPick,
}: {
  viewY: number;
  viewM: number;
  value: string;
  focusedIso: string;
  onCellKeyDown: (e: KeyboardEvent<HTMLButtonElement>, iso: string) => void;
  onPick: (iso: string) => void;
}) {
  const cells = buildCalendarGrid(viewY, viewM);
  return (
    <div className="grid grid-cols-7 gap-y-0.5 text-center">
      {cells.map((cell) => {
        const selected = cell.iso === value;
        return (
          <button
            key={cell.iso}
            type="button"
            aria-label={formatFullDateAria(cell.iso)}
            aria-pressed={selected}
            tabIndex={cell.iso === focusedIso ? 0 : -1}
            onKeyDown={(e) => onCellKeyDown(e, cell.iso)}
            onClick={() => onPick(cell.iso)}
            className={cn(
              "m-0 mx-auto inline-flex size-7 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 text-xs tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
              selected
                ? "bg-foreground font-semibold text-background"
                : cell.inMonth
                  ? "bg-transparent font-medium text-popover-foreground hover:bg-muted"
                  : "bg-transparent text-muted-foreground hover:bg-muted/60",
            )}
          >
            {cell.day}
          </button>
        );
      })}
    </div>
  );
}

function useCalendarNavigation(value: string) {
  const [view, setView] = useState(() => {
    const p = parseIsoDate(value);
    return { y: p.y, m: p.m };
  });
  const [focusedIso, setFocusedIso] = useState(() => {
    if (isValidIsoDate(value)) return value;
    const p = parseIsoDate(value);
    return toIsoDate(p.y, p.m, p.d);
  });
  const shiftView = (delta: number) => {
    const base = `${String(view.y).padStart(4, "0")}-${String(view.m).padStart(2, "0")}-01`;
    const next = parseIsoDate(shiftCalendarMonth(base, delta));
    setView({ y: next.y, m: next.m });
  };
  const handleCellKey = (e: KeyboardEvent<HTMLButtonElement>, iso: string) => {
    const nextIso = nextIsoFromCalendarKey(iso, e.key, e.shiftKey);
    if (!nextIso) return;
    e.preventDefault();
    const np = parseIsoDate(nextIso);
    setView({ y: np.y, m: np.m });
    setFocusedIso(nextIso);
  };
  return { view, focusedIso, shiftView, handleCellKey };
}

function CalendarDialogContent({
  value,
  labels,
  onSelect,
  onClose,
}: {
  value: string;
  labels: BillingScheduleLabels;
  onSelect: (iso: string) => void;
  onClose: () => void;
}) {
  const nav = useCalendarNavigation(value);
  return (
    <dialog
      open
      aria-label={labels.calendarDialogAria}
      className="inset-auto start-0 top-full z-30 m-0 mt-1.5 w-[16.5rem] rounded-xl border border-border/85 bg-popover p-3 text-popover-foreground shadow-[var(--ui-shadow-md)]"
    >
      <CalendarHeader
        labels={labels}
        onNext={() => nav.shiftView(1)}
        onPrev={() => nav.shiftView(-1)}
        viewM={nav.view.m}
        viewY={nav.view.y}
      />
      <div className="mb-1 grid grid-cols-7 text-center text-[11px] font-medium text-muted-foreground">
        {labels.weekdays.map((w) => (
          <span key={w}>{w}</span>
        ))}
      </div>
      <CalendarDaysGrid
        focusedIso={nav.focusedIso}
        onCellKeyDown={nav.handleCellKey}
        onPick={(iso) => {
          onSelect(iso);
          onClose();
        }}
        value={value}
        viewM={nav.view.m}
        viewY={nav.view.y}
      />
    </dialog>
  );
}

export function StartDateCalendar({
  open,
  value,
  labels,
  onSelect,
  onClose,
}: {
  open: boolean;
  value: string;
  labels: BillingScheduleLabels;
  onSelect: (iso: string) => void;
  onClose: () => void;
}) {
  if (!open) return null;
  return (
    <CalendarDialogContent labels={labels} onClose={onClose} onSelect={onSelect} value={value} />
  );
}
