"use client";

import { useCallback, useEffect, useMemo, useState, type RefObject } from "react";
import {
  addMonths,
  clampRange,
  computeCompareRange,
  getDefaultDateRange,
  monthIndex,
  normalizeRange,
  resolveInitialLeftMonth,
  startOfMonth,
  toDateKey,
  toDayStart,
} from "./date-range-picker.a-date.js";
import type {
  DateRange,
  DateRangeCompareMode,
  DateRangePickerProps,
  DateRangePreset,
} from "./date-range-picker.types.js";

function usePickerBounds(today?: Date, min?: Date, max?: Date) {
  const [fallbackToday] = useState(() => toDayStart(new Date()));
  const todayDate = useMemo(
    () => (today ? toDayStart(today) : fallbackToday),
    [today, fallbackToday],
  );
  return {
    todayDate,
    minDate: useMemo(() => (min ? toDayStart(min) : undefined), [min]),
    maxDate: useMemo(() => (max ? toDayStart(max) : todayDate), [max, todayDate]),
  };
}

function useDraftState(
  committedRange: DateRange,
  committedCompare: DateRangeCompareMode,
  maxDate: Date,
) {
  const [draftRange, setDraftRange] = useState<DateRange>(committedRange);
  const [draftCompare, setDraftCompare] = useState<DateRangeCompareMode>(committedCompare);
  const [pendingStart, setPendingStart] = useState<Date | null>(null);
  const [hoveredDate, setHoveredDate] = useState<Date | null>(null);
  const [viewMonth, setViewMonth] = useState<Date>(() =>
    resolveInitialLeftMonth(committedRange, maxDate),
  );
  const [navDir, setNavDir] = useState<-1 | 0 | 1>(0);
  const [focusedDate, setFocusedDate] = useState<Date>(committedRange.end);
  const [focusTick, setFocusTick] = useState(0);

  const resetDraft = useCallback(() => {
    setDraftRange(committedRange);
    setDraftCompare(committedCompare);
    setPendingStart(null);
    setHoveredDate(null);
    setViewMonth(resolveInitialLeftMonth(committedRange, maxDate));
    setNavDir(0);
    setFocusedDate(committedRange.end);
  }, [committedRange, committedCompare, maxDate]);

  return {
    draftRange,
    setDraftRange,
    draftCompare,
    setDraftCompare,
    pendingStart,
    setPendingStart,
    hoveredDate,
    setHoveredDate,
    viewMonth,
    setViewMonth,
    navDir,
    setNavDir,
    focusedDate,
    setFocusedDate,
    focusTick,
    setFocusTick,
    resetDraft,
  };
}

function useDraftHandlers(
  draft: ReturnType<typeof useDraftState>,
  todayDate: Date,
  minDate: Date | undefined,
  maxDate: Date,
) {
  const selectPreset = (preset: DateRangePreset) => {
    const next = clampRange(preset.range(todayDate), minDate, maxDate);
    draft.setDraftRange(next);
    draft.setPendingStart(null);
    draft.setHoveredDate(null);
    draft.setFocusedDate(next.end);
    draft.setNavDir(0);
    draft.setViewMonth(resolveInitialLeftMonth(next, maxDate));
  };
  const selectDate = (day: Date) => {
    draft.setFocusedDate(day);
    if (!draft.pendingStart) {
      draft.setPendingStart(day);
      draft.setHoveredDate(day);
      return;
    }
    draft.setDraftRange(normalizeRange(draft.pendingStart, day));
    draft.setPendingStart(null);
    draft.setHoveredDate(null);
  };
  const focusDate = (day: Date) => {
    const targetM = monthIndex(day);
    const leftM = monthIndex(draft.viewMonth);
    if (targetM < leftM) {
      draft.setNavDir(-1);
      draft.setViewMonth(startOfMonth(day));
    } else if (targetM > leftM + 1) {
      draft.setNavDir(1);
      draft.setViewMonth(addMonths(startOfMonth(day), -1));
    }
    draft.setFocusedDate(day);
    draft.setFocusTick((n) => n + 1);
  };
  const navigateMonth = (delta: -1 | 1) => {
    draft.setNavDir(delta);
    draft.setViewMonth((prev) => addMonths(prev, delta));
  };
  return { selectPreset, selectDate, focusDate, navigateMonth };
}

function useCommittedState(
  props: DateRangePickerProps,
  todayDate: Date,
  minDate: Date | undefined,
  maxDate: Date,
) {
  const { value, compareMode, open, onOpenChange } = props;
  const [innerRange, setInnerRange] = useState<DateRange>(() =>
    props.defaultValue
      ? clampRange(props.defaultValue, minDate, maxDate)
      : getDefaultDateRange(todayDate, minDate, maxDate),
  );
  const [innerCompare, setInnerCompare] = useState<DateRangeCompareMode>(
    props.defaultCompare ?? "off",
  );
  const [innerOpen, setInnerOpen] = useState(props.defaultOpen ?? false);
  const committedRange = useMemo(
    () => (value ? normalizeRange(value.start, value.end) : innerRange),
    [value, innerRange],
  );
  const setOpen = useCallback(
    (next: boolean) => {
      if (open === undefined) setInnerOpen(next);
      onOpenChange?.(next);
    },
    [open, onOpenChange],
  );
  return {
    committedRange,
    committedCompare: compareMode ?? innerCompare,
    isOpen: open ?? innerOpen,
    setInnerRange,
    setInnerCompare,
    setOpen,
  };
}

export function useDateRangeController(props: DateRangePickerProps) {
  const { value, compareMode, onChange, onCompareModeChange } = props;
  const { todayDate, minDate, maxDate } = usePickerBounds(props.today, props.min, props.max);
  const compareEnabled = props.compare ?? true;
  const committed = useCommittedState(props, todayDate, minDate, maxDate);
  const draft = useDraftState(committed.committedRange, committed.committedCompare, maxDate);
  const handlers = useDraftHandlers(draft, todayDate, minDate, maxDate);
  const apply = () => {
    if (draft.pendingStart) return;
    const mode: DateRangeCompareMode = compareEnabled ? draft.draftCompare : "off";
    const cmpRange = compareEnabled ? computeCompareRange(draft.draftRange, mode) : null;
    if (value === undefined) committed.setInnerRange(draft.draftRange);
    if (compareMode === undefined) committed.setInnerCompare(mode);
    onChange?.(draft.draftRange, cmpRange, mode);
    if (mode !== committed.committedCompare) onCompareModeChange?.(mode);
    committed.setOpen(false);
  };
  return {
    todayDate,
    minDate,
    maxDate,
    compareEnabled,
    committedRange: committed.committedRange,
    committedCompare: committed.committedCompare,
    isOpen: committed.isOpen,
    setOpen: committed.setOpen,
    draft,
    handlers,
    apply,
  };
}

export function usePickerDomEffects(
  ctrl: ReturnType<typeof useDateRangeController>,
  disabled: boolean | undefined,
  rootRef: RefObject<HTMLDivElement | null>,
  triggerRef: RefObject<HTMLButtonElement | null>,
  gridRef: RefObject<HTMLDivElement | null>,
) {
  const { resetDraft, focusTick, focusedDate } = ctrl.draft;
  const { isOpen, setOpen } = ctrl;
  const dismiss = useCallback(
    (returnFocus: boolean) => {
      resetDraft();
      setOpen(false);
      if (returnFocus) triggerRef.current?.focus();
    },
    [resetDraft, setOpen, triggerRef],
  );
  useEffect(() => {
    if (!isOpen) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) dismiss(false);
    };
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      dismiss(true);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [isOpen, rootRef, dismiss]);
  useEffect(() => {
    if (focusTick === 0 || !isOpen) return;
    gridRef.current
      ?.querySelector<HTMLButtonElement>(`button[data-date="${toDateKey(focusedDate)}"]`)
      ?.focus();
  }, [focusTick, isOpen, focusedDate, gridRef]);
  const toggle = () => {
    if (disabled) return;
    if (isOpen) return dismiss(false);
    resetDraft();
    setOpen(true);
  };
  return { dismiss, toggle };
}
