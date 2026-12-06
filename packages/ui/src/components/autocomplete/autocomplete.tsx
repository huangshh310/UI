"use client";

/**
 * Autocomplete：以输入文本为值的搜索建议框。
 * 与 Combobox 不同，它不把候选项当作表单选中值；点击建议只是补全当前输入。
 */
import { Autocomplete as BaseAutocomplete } from "@base-ui/react/autocomplete";
import { cn } from "@matt-ui/utils";
import { useId } from "react";
import { AutocompleteControl } from "./autocomplete-control.js";
import { AutocompleteFeedback } from "./autocomplete-feedback.js";
import { AutocompletePopup } from "./autocomplete-popup.js";
import type { AutocompleteOption, AutocompleteProps } from "./autocomplete.types.js";

export const Autocomplete = ({
  options,
  label,
  placeholder = "输入关键词…",
  emptyText = "没有匹配建议",
  value,
  defaultValue,
  onValueChange,
  mode = "list",
  disabled,
  required,
  hint,
  error,
  prefix,
  className,
  "aria-label": ariaLabel,
}: AutocompleteProps) => {
  const id = useId();
  return (
    <div data-slot="autocomplete" className={cn("flex w-full flex-col gap-1.5", className)}>
      {label && (
        <label htmlFor={id} className="text-[13px] font-medium tracking-tight text-foreground">
          {label}
        </label>
      )}
      <BaseAutocomplete.Root
        items={options}
        value={value}
        defaultValue={defaultValue}
        onValueChange={(next) => onValueChange?.(next)}
        mode={mode}
        disabled={disabled}
        required={required}
        itemToStringValue={(item: AutocompleteOption) => item.label}
      >
        <AutocompleteControl
          id={id}
          ariaLabel={ariaLabel}
          placeholder={placeholder}
          invalid={Boolean(error)}
          prefix={prefix}
        />
        <AutocompletePopup emptyText={emptyText} />
      </BaseAutocomplete.Root>
      <AutocompleteFeedback hint={hint} error={error} />
    </div>
  );
};
