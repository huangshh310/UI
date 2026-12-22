"use client";

import { Popover } from "@base-ui/react/popover";
import { cn } from "@matt-ui/utils";
import { Calendar as CalendarIcon, ChevronDown, X } from "lucide-react";
import type { DatePickerRadius, DatePickerSize, DatePickerVariant } from "./date-picker.types.js";
import { datePickerTriggerVariants } from "./date-picker.variants.js";

const CLEAR_BTN_CLASSES =
  "absolute top-1/2 right-8 inline-flex size-5.5 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md border border-solid border-transparent bg-transparent text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent hover:text-foreground focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export interface TriggerFieldProps {
  triggerId: string;
  label?: string;
  labelId: string;
  valueId: string;
  messageId?: string;
  ariaLabel?: string;
  display: string | null;
  placeholder: string;
  clearLabel: string;
  canClear: boolean;
  disabled: boolean;
  readOnly: boolean;
  required: boolean;
  invalid: boolean;
  variant: DatePickerVariant;
  size: DatePickerSize;
  radius: DatePickerRadius;
  onClear: () => void;
}

const TriggerValue = ({
  showSrLabel,
  ariaLabel,
  valueId,
  display,
  placeholder,
  canClear,
}: {
  showSrLabel: boolean;
  ariaLabel?: string;
  valueId: string;
  display: string | null;
  placeholder: string;
  canClear: boolean;
}) => (
  <span className={cn("inline-flex min-w-0 items-center gap-2", canClear && "pr-7")}>
    <CalendarIcon aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
    {showSrLabel && <span className="sr-only">{ariaLabel} </span>}
    <span id={valueId} className={cn("truncate tabular-nums", !display && "text-muted-foreground")}>
      {display ?? placeholder}
    </span>
  </span>
);

export const TriggerField = (p: TriggerFieldProps) => (
  <div className="relative">
    <Popover.Trigger
      id={p.triggerId}
      disabled={p.disabled || p.readOnly}
      aria-labelledby={p.label ? `${p.labelId} ${p.valueId}` : undefined}
      aria-describedby={p.messageId}
      data-required={p.required || undefined}
      aria-invalid={p.invalid || undefined}
      className={datePickerTriggerVariants({
        variant: p.variant,
        size: p.size,
        radius: p.radius,
        invalid: p.invalid,
      })}
    >
      <TriggerValue
        showSrLabel={Boolean(!p.label && p.ariaLabel)}
        ariaLabel={p.ariaLabel}
        valueId={p.valueId}
        display={p.display}
        placeholder={p.placeholder}
        canClear={p.canClear}
      />
      <ChevronDown
        aria-hidden="true"
        className="size-3.5 shrink-0 text-muted-foreground transition-transform duration-(--ui-duration-normal) group-data-popup-open:rotate-180"
      />
    </Popover.Trigger>
    {p.canClear && (
      <button
        type="button"
        data-slot="date-picker-clear"
        aria-label={p.clearLabel}
        onClick={p.onClear}
        className={CLEAR_BTN_CLASSES}
      >
        <X aria-hidden="true" className="size-3.5" />
      </button>
    )}
  </div>
);
