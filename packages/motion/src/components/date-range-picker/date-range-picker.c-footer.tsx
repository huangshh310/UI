"use client";

import { cn } from "@matt-ui/utils";
import { diffDaysInclusive, formatDateFull, formatDateRange } from "./date-range-picker.a-date.js";
import type {
  DateRange,
  DateRangeCompareMode,
  DateRangePickerLabels,
  DateRangePickerProps,
  DateRangePreset,
} from "./date-range-picker.types.js";
import {
  drpApplyBtn,
  drpCancelBtn,
  drpPresetBtn,
  drpSegBtn,
  drpSegTrack,
} from "./date-range-picker.variants.js";

export function stripPickerProps(props: DateRangePickerProps) {
  const {
    value: _v,
    defaultValue: _dv,
    onChange: _oc,
    presets: _p,
    compare: _cmp,
    compareMode: _cm,
    defaultCompare: _dc,
    onCompareModeChange: _ocmc,
    weekStartsOn: _w,
    min: _min,
    max: _max,
    open: _o,
    defaultOpen: _do,
    onOpenChange: _ooc,
    today: _t,
    disabled: _d,
    surface: _s,
    labels: _l,
    className: _c,
    ...rest
  } = props;
  return rest;
}

export interface PresetSidebarProps {
  presets: readonly DateRangePreset[];
  activePresetId: string | null;
  labels: DateRangePickerLabels;
  onSelectPreset: (preset: DateRangePreset) => void;
}

export function PresetSidebar({
  presets,
  activePresetId,
  labels,
  onSelectPreset,
}: PresetSidebarProps) {
  return (
    <div className="w-full border-b border-border/75 p-2 sm:w-[140px] sm:shrink-0 sm:border-r sm:border-b-0">
      <ul aria-label={labels.presetsAria} className="m-0 flex list-none flex-col gap-0.5 p-0">
        {presets.map((preset) => {
          const active = preset.id === activePresetId;
          return (
            <li key={preset.id}>
              <button
                type="button"
                aria-pressed={active}
                data-active={active ? "true" : undefined}
                onClick={() => onSelectPreset(preset)}
                className={drpPresetBtn}
              >
                <span className="truncate">{preset.label}</span>
              </button>
            </li>
          );
        })}
        <li
          data-slot="date-range-picker-custom"
          data-active={activePresetId === null ? "true" : undefined}
          className="mt-1 border-t border-border/60 px-2.5 pt-2 pb-1 text-xs text-muted-foreground data-[active=true]:font-medium data-[active=true]:text-foreground"
        >
          {labels.custom}
        </li>
      </ul>
    </div>
  );
}

function ComparePreviewRow({
  compareRange,
  prefix,
}: {
  compareRange: DateRange | null;
  prefix: string;
}) {
  return (
    <div
      className={cn(
        "grid transition-[grid-template-rows,opacity] duration-(--ui-duration-normal) ease-out motion-reduce:transition-none",
        compareRange ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
      )}
    >
      <div className="overflow-hidden">
        {compareRange && (
          <div className="flex items-center gap-1.5 pt-1.5 text-xs text-muted-foreground tabular-nums">
            <span
              aria-hidden="true"
              className="inline-block h-2 w-3.5 shrink-0 rounded-[2px] bg-info/25 ring-1 ring-inset ring-signal/40"
            />
            <span>
              {prefix} {formatDateRange(compareRange)}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

function CompareControls({
  compareMode,
  compareRange,
  labels,
  onCompareModeChange,
}: {
  compareMode: DateRangeCompareMode;
  compareRange: DateRange | null;
  labels: DateRangePickerLabels;
  onCompareModeChange: (mode: DateRangeCompareMode) => void;
}) {
  const options: readonly { mode: DateRangeCompareMode; label: string }[] = [
    { mode: "off", label: labels.compareOff },
    { mode: "previous", label: labels.comparePrevious },
    { mode: "year", label: labels.compareYear },
  ];
  return (
    <>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <span className="text-xs text-muted-foreground">{labels.compareLabel}</span>
        <fieldset className="m-0 min-w-0 border-0 p-0">
          <legend className="sr-only">{labels.compareAria}</legend>
          <div className={drpSegTrack}>
            {options.map((opt) => (
              <button
                key={opt.mode}
                type="button"
                aria-pressed={compareMode === opt.mode}
                data-active={compareMode === opt.mode ? "true" : undefined}
                onClick={() => onCompareModeChange(opt.mode)}
                className={drpSegBtn}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </fieldset>
      </div>
      <ComparePreviewRow compareRange={compareRange} prefix={labels.comparePrefix} />
    </>
  );
}

export interface DateRangeFooterProps {
  draftRange: DateRange;
  pendingStart: Date | null;
  compare: boolean;
  compareMode: DateRangeCompareMode;
  compareRange: DateRange | null;
  labels: DateRangePickerLabels;
  onCompareModeChange: (mode: DateRangeCompareMode) => void;
  onCancel: () => void;
  onApply: () => void;
}

export function DateRangeFooter(props: DateRangeFooterProps) {
  const { draftRange, pendingStart, labels } = props;
  const dayTotal = pendingStart ? 1 : diffDaysInclusive(draftRange.start, draftRange.end);
  const summary = pendingStart
    ? labels.pendingEnd(formatDateFull(pendingStart))
    : formatDateRange(draftRange);
  return (
    <div
      data-slot="date-range-picker-footer"
      className="flex flex-wrap items-end justify-between gap-3 border-t border-border/75 px-4 py-3"
    >
      <div className="min-w-0 flex-1">
        <output className="flex flex-wrap items-baseline gap-2 text-[12.5px] leading-snug">
          <span className="font-medium text-foreground tabular-nums">{summary}</span>
          <span className="text-xs text-muted-foreground tabular-nums">
            {labels.daysCount(dayTotal)}
          </span>
        </output>
        {props.compare && (
          <CompareControls
            compareMode={props.compareMode}
            compareRange={props.compareRange}
            labels={labels}
            onCompareModeChange={props.onCompareModeChange}
          />
        )}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <button type="button" onClick={props.onCancel} className={drpCancelBtn}>
          {labels.cancel}
        </button>
        <button
          type="button"
          disabled={pendingStart !== null}
          onClick={props.onApply}
          className={drpApplyBtn}
        >
          {labels.apply}
        </button>
      </div>
    </div>
  );
}
