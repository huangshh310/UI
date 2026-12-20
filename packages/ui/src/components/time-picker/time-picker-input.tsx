"use client";

/**
 * TimePicker 触发输入框：可键盘输入的文本框 + 清空按钮 + 时钟图标。
 * 纯展示部件，全部交互回调由父组件注入。
 */
import { cn } from "@matt-ui/utils";
import { Clock } from "lucide-react";
import { ClearButton } from "./time-picker-parts.js";
import type { TimePickerRadius, TimePickerSize, TimePickerVariant } from "./time-picker.types.js";
import { timePickerTriggerVariants } from "./time-picker.variants.js";

export interface TimePickerInputProps {
  bindRef: (node: HTMLInputElement | null) => void;
  inputId: string;
  popupId: string;
  messageId?: string;
  open: boolean;
  value: string;
  placeholder: string;
  clearLabel: string;
  ariaLabel: string;
  invalid: boolean;
  canClear: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  variant: TimePickerVariant;
  size: TimePickerSize;
  radius: TimePickerRadius;
  onOpen: () => void;
  onClear: () => void;
  onChange: (text: string) => void;
  onBlurInput: () => void;
  onKeyInput: (key: string) => void;
}

export const TimePickerInput = ({ bindRef, popupId, ...p }: TimePickerInputProps) => (
  <div className="relative">
    <input
      ref={bindRef}
      id={p.inputId}
      type="text"
      role="combobox"
      aria-expanded={p.open}
      aria-controls={popupId}
      aria-invalid={p.invalid || undefined}
      aria-describedby={p.messageId}
      aria-label={p.ariaLabel}
      disabled={p.disabled}
      readOnly={p.readOnly}
      required={p.required}
      placeholder={p.placeholder}
      value={p.value}
      className={cn(
        timePickerTriggerVariants({
          variant: p.variant,
          size: p.size,
          radius: p.radius,
          invalid: p.invalid,
        }),
        p.canClear && "pr-12",
        !p.canClear && "pr-9",
      )}
      onClick={p.onOpen}
      onFocus={p.onOpen}
      onChange={(event) => p.onChange(event.target.value)}
      onBlur={p.onBlurInput}
      onKeyDown={(event) => p.onKeyInput(event.key)}
    />
    {p.canClear && <ClearButton label={p.clearLabel} onClear={p.onClear} />}
    <Clock
      aria-hidden="true"
      className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-muted-foreground"
    />
  </div>
);
