// 本文件由 scripts/generate-registry.mjs 从 packages/ui 的源码生成，请勿手工修改。
"use client";

/**
 * Autocomplete：以输入文本为值的搜索建议框。
 * 与 Combobox 不同，它不把候选项当作表单选中值；点击建议只是补全当前输入。
 */

import { cn } from "@/lib/utils";
import { Autocomplete as BaseAutocomplete } from "@base-ui/react/autocomplete";
import { cva } from "class-variance-authority";
import { Search, X } from "lucide-react";
import { type ReactNode, useId } from "react";

export const autocompleteGroupVariants = cva(
  "flex h-10 w-full items-center gap-2 rounded-lg border border-solid border-input bg-background px-3 text-sm shadow-xs transition-colors focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/20 data-disabled:opacity-50",
);

export const autocompletePopupVariants = cva(
  "z-(--ui-z-dropdown) w-(--anchor-width) min-w-40 overflow-hidden rounded-xl border border-solid border-border/80 bg-popover text-popover-foreground shadow-[0_14px_36px_-12px_rgba(0,0,0,0.18)] backdrop-blur-xl dark:border-white/10 dark:shadow-[0_20px_44px_-14px_rgba(0,0,0,0.72)]",
);

export const autocompleteItemVariants = cva(
  "flex cursor-default select-none flex-col gap-0.5 rounded-lg px-2.5 py-2 text-sm text-foreground outline-none data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-accent",
);
export interface AutocompleteOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

export interface AutocompleteProps {
  options: AutocompleteOption[];
  label?: string;
  placeholder?: string;
  emptyText?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  mode?: "list" | "both" | "inline" | "none";
  disabled?: boolean;
  required?: boolean;
  hint?: string;
  error?: string;
  prefix?: ReactNode;
  className?: string;
  "aria-label"?: string;
}
const inputClass =
  "h-full w-full min-w-0 appearance-none border-0 bg-transparent p-0 text-sm text-foreground outline-none placeholder:text-muted-foreground";
const actionClass =
  "inline-flex size-5.5 shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring";

const AutocompleteControl = ({
  id,
  ariaLabel,
  placeholder,
  invalid,
  prefix,
}: {
  id: string;
  ariaLabel?: string;
  placeholder: string;
  invalid: boolean;
  prefix?: ReactNode;
}) => (
  <BaseAutocomplete.InputGroup className={autocompleteGroupVariants()}>
    <span aria-hidden="true" className="inline-flex shrink-0 text-muted-foreground/80">
      {prefix ?? <Search className="size-3.5" />}
    </span>
    <BaseAutocomplete.Input
      id={id}
      aria-label={ariaLabel}
      aria-invalid={invalid ? true : undefined}
      placeholder={placeholder}
      className={inputClass}
    />
    <BaseAutocomplete.Clear aria-label="清除输入" className={actionClass}>
      <X aria-hidden="true" className="size-3.5" />
    </BaseAutocomplete.Clear>
  </BaseAutocomplete.InputGroup>
);
const AutocompleteFeedback = ({ hint, error }: { hint?: string; error?: string }) => {
  if (error) {
    return (
      <p role="alert" className="m-0 text-xs text-destructive">
        {error}
      </p>
    );
  }
  if (hint) {
    return <p className="m-0 text-xs text-muted-foreground">{hint}</p>;
  }
  return null;
};
const AutocompleteSuggestion = ({ item }: { item: AutocompleteOption }) => (
  <BaseAutocomplete.Item
    value={item}
    disabled={item.disabled}
    className={autocompleteItemVariants()}
  >
    <span className="truncate font-medium">{item.label}</span>
    {item.description && (
      <span className="truncate text-xs text-muted-foreground">{item.description}</span>
    )}
  </BaseAutocomplete.Item>
);

const AutocompletePopup = ({ emptyText }: { emptyText: string }) => (
  <BaseAutocomplete.Portal>
    <BaseAutocomplete.Positioner
      side="bottom"
      align="start"
      sideOffset={6}
      className="z-50 outline-none"
    >
      <BaseAutocomplete.Popup className={autocompletePopupVariants()}>
        <BaseAutocomplete.Empty className="px-3 py-5 text-center text-xs text-muted-foreground empty:hidden">
          {emptyText}
        </BaseAutocomplete.Empty>
        <BaseAutocomplete.List className="max-h-64 overflow-y-auto p-1 outline-none empty:hidden">
          {(item: AutocompleteOption) => <AutocompleteSuggestion key={item.value} item={item} />}
        </BaseAutocomplete.List>
      </BaseAutocomplete.Popup>
    </BaseAutocomplete.Positioner>
  </BaseAutocomplete.Portal>
);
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
