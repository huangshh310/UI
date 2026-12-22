"use client";

/**
 * DatePicker 内部子部件：左侧快捷预设轨道、辅助反馈与表单序列化。
 */
import { cn } from "@matt-ui/utils";
import type { DateRange } from "../calendar/index.js";
import type { DatePickerPreset } from "./date-picker.types.js";
import { isPresetActive } from "./date-picker.variants.js";

export const PresetRail = ({
  presets,
  mode,
  value,
  range,
  onPick,
}: {
  presets: DatePickerPreset[];
  mode: "single" | "range";
  value: Date | null;
  range: DateRange;
  onPick: (preset: DatePickerPreset) => void;
}) => (
  <div className="flex flex-wrap gap-1 p-2 sm:w-32 sm:flex-col">
    {presets.map((preset) => {
      const active = isPresetActive(preset, mode, value, range);
      return (
        <button
          key={preset.label}
          type="button"
          onClick={() => onPick(preset)}
          className={cn(
            "h-8 cursor-pointer rounded-lg border border-solid border-transparent px-2.5 text-left font-sans text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
            active
              ? "bg-secondary text-foreground dark:bg-accent"
              : "bg-transparent text-muted-foreground hover:bg-accent hover:text-foreground",
          )}
        >
          {preset.label}
        </button>
      );
    })}
  </div>
);

export const DatePickerMessage = ({
  id,
  error,
  hint,
}: {
  id: string;
  error?: string;
  hint?: string;
}) => {
  if (error) {
    return (
      <p id={id} role="alert" className="m-0 text-xs font-medium text-destructive">
        {error}
      </p>
    );
  }
  return hint ? (
    <p id={id} className="m-0 text-xs text-muted-foreground">
      {hint}
    </p>
  ) : null;
};

const formatHiddenDate = (d: Date | null) =>
  d
    ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
    : "";

export const serializeHiddenValue = (
  mode: "single" | "range",
  value: Date | null,
  range: DateRange,
) =>
  mode === "range"
    ? range.start || range.end
      ? `${formatHiddenDate(range.start)}/${formatHiddenDate(range.end)}`
      : ""
    : formatHiddenDate(value);
