"use client";

import { cn } from "@matt-ui/utils";
import { Calendar, ChevronDown } from "lucide-react";
import { useId, useMemo, useRef, type Ref } from "react";
import {
  DEFAULT_DATE_RANGE_PICKER_LABELS,
  DEFAULT_DATE_RANGE_PRESETS,
  computeCompareRange,
  findActivePresetId,
  formatDateRange,
  resolveFocusKey,
} from "./date-range-picker.a-date.js";
import { DualCalendar } from "./date-range-picker.b-calendar.js";
import { DateRangeFooter, PresetSidebar, stripPickerProps } from "./date-range-picker.c-footer.js";
import { useDateRangeController, usePickerDomEffects } from "./date-range-picker.d-state.js";
import type {
  DateRange,
  DateRangePickerLabels,
  DateRangePickerProps,
  DateRangePreset,
} from "./date-range-picker.types.js";
import {
  drpDialog,
  drpPanel,
  drpPanelInner,
  drpRoot,
  drpTrigger,
} from "./date-range-picker.variants.js";

type PickerController = ReturnType<typeof useDateRangeController>;

function PickerTrigger({
  ref,
  disabled,
  panelId,
  ctrl,
  comparePrefix,
  onToggle,
}: {
  ref: Ref<HTMLButtonElement>;
  disabled?: boolean;
  panelId: string;
  ctrl: PickerController;
  comparePrefix: string;
  onToggle: () => void;
}) {
  const compareRange = ctrl.compareEnabled
    ? computeCompareRange(ctrl.committedRange, ctrl.committedCompare)
    : null;
  return (
    <button
      ref={ref}
      type="button"
      disabled={disabled}
      aria-haspopup="dialog"
      aria-expanded={ctrl.isOpen}
      aria-controls={panelId}
      onClick={onToggle}
      className={drpTrigger}
    >
      <Calendar className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
      <span className="truncate tabular-nums">{formatDateRange(ctrl.committedRange)}</span>
      {compareRange && (
        <span className="truncate text-xs font-normal text-muted-foreground tabular-nums">
          {comparePrefix} {formatDateRange(compareRange)}
        </span>
      )}
      <ChevronDown
        aria-hidden="true"
        className={cn(
          "size-3.5 shrink-0 text-muted-foreground transition-transform duration-(--ui-duration-fast)",
          ctrl.isOpen && "rotate-180",
        )}
      />
    </button>
  );
}

function PickerDialogBody({
  labels,
  presets,
  weekStartsOn,
  ctrl,
  cmpRange,
  gridRef,
}: {
  labels: DateRangePickerLabels;
  presets: readonly DateRangePreset[];
  weekStartsOn: 0 | 1;
  ctrl: PickerController;
  cmpRange: DateRange | null;
  gridRef: Ref<HTMLDivElement>;
}) {
  const { draft, handlers, todayDate, minDate, maxDate } = ctrl;
  const activePresetId = draft.pendingStart
    ? null
    : findActivePresetId(draft.draftRange, presets, todayDate, minDate, maxDate);
  const focusKey = resolveFocusKey(draft.focusedDate, draft.viewMonth, minDate, maxDate);
  return (
    <div className="flex flex-col sm:flex-row">
      <PresetSidebar
        presets={presets}
        activePresetId={activePresetId}
        labels={labels}
        onSelectPreset={handlers.selectPreset}
      />
      <DualCalendar
        ref={gridRef}
        viewMonth={draft.viewMonth}
        navDir={draft.navDir}
        draftRange={draft.draftRange}
        pendingStart={draft.pendingStart}
        hoveredDate={draft.hoveredDate}
        compareRange={cmpRange}
        today={todayDate}
        min={minDate}
        max={maxDate}
        weekStartsOn={weekStartsOn}
        focusKey={focusKey}
        labels={labels}
        onNavigate={handlers.navigateMonth}
        onSelectDate={handlers.selectDate}
        onHoverDate={draft.setHoveredDate}
        onFocusDate={handlers.focusDate}
      />
    </div>
  );
}

function PickerDialog({
  panelId,
  labels,
  presets,
  weekStartsOn,
  ctrl,
  gridRef,
  onCancel,
}: {
  panelId: string;
  labels: DateRangePickerLabels;
  presets: readonly DateRangePreset[];
  weekStartsOn: 0 | 1;
  ctrl: PickerController;
  gridRef: Ref<HTMLDivElement>;
  onCancel: () => void;
}) {
  const { draft, compareEnabled } = ctrl;
  const cmpRange = compareEnabled
    ? computeCompareRange(draft.draftRange, draft.draftCompare)
    : null;
  return (
    <dialog open id={panelId} aria-label={labels.dialogAria} className={drpDialog}>
      <div className={drpPanel}>
        <div className={drpPanelInner}>
          <PickerDialogBody
            labels={labels}
            presets={presets}
            weekStartsOn={weekStartsOn}
            ctrl={ctrl}
            cmpRange={cmpRange}
            gridRef={gridRef}
          />
          <DateRangeFooter
            draftRange={draft.draftRange}
            pendingStart={draft.pendingStart}
            compare={compareEnabled}
            compareMode={draft.draftCompare}
            compareRange={cmpRange}
            labels={labels}
            onCompareModeChange={draft.setDraftCompare}
            onCancel={onCancel}
            onApply={ctrl.apply}
          />
        </div>
      </div>
    </dialog>
  );
}

export function DateRangePicker(props: DateRangePickerProps) {
  const labels = useMemo(
    () => ({ ...DEFAULT_DATE_RANGE_PICKER_LABELS, ...props.labels }),
    [props.labels],
  );
  const ctrl = useDateRangeController(props);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const { dismiss, toggle } = usePickerDomEffects(
    ctrl,
    props.disabled,
    rootRef,
    triggerRef,
    gridRef,
  );
  const panelId = useId();
  return (
    <div
      ref={rootRef}
      data-slot="date-range-picker"
      data-surface={props.surface ?? "clean"}
      data-open={ctrl.isOpen ? "true" : undefined}
      className={cn(drpRoot, props.className)}
      {...stripPickerProps(props)}
    >
      <PickerTrigger
        ref={triggerRef}
        disabled={props.disabled}
        panelId={panelId}
        ctrl={ctrl}
        comparePrefix={labels.comparePrefix}
        onToggle={toggle}
      />
      {ctrl.isOpen && (
        <PickerDialog
          panelId={panelId}
          labels={labels}
          presets={props.presets ?? DEFAULT_DATE_RANGE_PRESETS}
          weekStartsOn={props.weekStartsOn ?? 1}
          ctrl={ctrl}
          gridRef={gridRef}
          onCancel={() => dismiss(false)}
        />
      )}
    </div>
  );
}
