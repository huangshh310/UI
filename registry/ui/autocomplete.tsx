// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * Autocomplete：以输入文本为值的搜索建议框。
 * 与 Combobox 不同，它不把候选项当作表单选中值；点击建议只是补全当前输入。
 * 建议项由使用者通过 options 提供，组件不内置任何建议数据。
 */

import { cn } from "@/lib/utils";
import { Autocomplete as BaseAutocomplete } from "@base-ui/react/autocomplete";
import { cva } from "class-variance-authority";
import { Search, X } from "lucide-react";
import { type CSSProperties, type ReactNode, useId, useMemo } from "react";

export const autocompleteGroupVariants = cva(
  "flex h-10 w-full items-center gap-2 rounded-lg border border-solid border-input bg-background px-3 text-sm shadow-xs transition-colors focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/20 data-disabled:opacity-50",
);

export const autocompletePopupVariants = cva(
  "w-(--anchor-width) min-w-40 overflow-hidden rounded-xl border border-solid border-border/80 bg-popover text-popover-foreground shadow-[0_14px_36px_-12px_rgba(0,0,0,0.18)] backdrop-blur-xl dark:border-white/10 dark:shadow-[0_20px_44px_-14px_rgba(0,0,0,0.72)]",
);

export const autocompleteItemVariants = cva(
  "flex cursor-default select-none flex-col gap-0.5 rounded-lg px-2.5 py-2 text-sm text-foreground outline-none data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-accent",
);
/** 一条建议项：value 为稳定标识，label 为回填到输入框的文本 */
export interface AutocompleteOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

/** 组件内部生成的文案 */
export interface AutocompleteLabels {
  /** 没有匹配建议时的提示 */
  empty: string;
  /** 清除按钮的可访问名称 */
  clear: string;
}

export interface AutocompleteProps {
  /** 建议项列表，由使用者提供 */
  options: AutocompleteOption[];
  label?: ReactNode;
  placeholder?: string;
  /** 受控的输入文本 */
  value?: string;
  /** 非受控的初始输入文本 */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** 受控的建议面板展开状态 */
  open?: boolean;
  /** 非受控的初始展开状态 */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  mode?: "list" | "both" | "inline" | "none";
  name?: string;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  hint?: ReactNode;
  error?: ReactNode;
  prefix?: ReactNode;
  /** 覆盖组件内部文案 */
  labels?: Partial<AutocompleteLabels>;
  className?: string;
  style?: CSSProperties;
  "aria-label"?: string;
}
const inputClass =
  "h-full w-full min-w-0 appearance-none border-0 bg-transparent p-0 text-sm text-foreground outline-none placeholder:text-muted-foreground";
const actionClass =
  "inline-flex size-5.5 shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring";

const AutocompleteControl = ({
  id,
  ariaLabel,
  describedBy,
  placeholder,
  invalid,
  required,
  prefix,
  clearLabel,
}: {
  id: string;
  ariaLabel?: string;
  describedBy?: string;
  placeholder?: string;
  invalid: boolean;
  required?: boolean;
  prefix?: ReactNode;
  clearLabel: string;
}) => (
  <BaseAutocomplete.InputGroup
    data-slot="autocomplete-control"
    className={autocompleteGroupVariants()}
  >
    <span aria-hidden="true" className="inline-flex shrink-0 text-muted-foreground/80">
      {prefix ?? <Search className="size-3.5" />}
    </span>
    <BaseAutocomplete.Input
      id={id}
      aria-label={ariaLabel}
      aria-invalid={invalid ? true : undefined}
      aria-required={required || undefined}
      aria-describedby={describedBy}
      placeholder={placeholder}
      className={inputClass}
    />
    <BaseAutocomplete.Clear
      aria-label={clearLabel}
      data-slot="autocomplete-clear"
      className={actionClass}
    >
      <X aria-hidden="true" className="size-3.5" />
    </BaseAutocomplete.Clear>
  </BaseAutocomplete.InputGroup>
);
const AutocompleteFeedback = ({
  id,
  hint,
  error,
}: {
  id?: string;
  hint?: ReactNode;
  error?: ReactNode;
}) => {
  if (error) {
    return (
      <p
        id={id}
        role="alert"
        data-slot="autocomplete-error"
        className="m-0 text-xs text-destructive"
      >
        {error}
      </p>
    );
  }
  if (hint) {
    return (
      <p id={id} data-slot="autocomplete-hint" className="m-0 text-xs text-muted-foreground">
        {hint}
      </p>
    );
  }
  return null;
};
const AutocompleteSuggestion = ({ item }: { item: AutocompleteOption }) => (
  <BaseAutocomplete.Item
    value={item}
    data-slot="autocomplete-item"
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
      className="z-(--ui-z-popover) outline-none"
    >
      <BaseAutocomplete.Popup
        data-slot="autocomplete-popup"
        className={autocompletePopupVariants()}
      >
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
export const DEFAULT_AUTOCOMPLETE_LABELS: AutocompleteLabels = {
  empty: "没有匹配建议",
  clear: "清除输入",
};
const optionToString = (item: AutocompleteOption) => item.label;

const AutocompleteLabel = ({ id, label }: { id: string; label?: AutocompleteProps["label"] }) =>
  label ? (
    <label
      htmlFor={id}
      data-slot="autocomplete-label"
      className="text-[13px] font-medium tracking-tight text-foreground"
    >
      {label}
    </label>
  ) : null;

export const Autocomplete = (props: AutocompleteProps) => {
  const id = useId();
  const messageId = `${id}-message`;
  const { options, label, onValueChange, onOpenChange, mode = "list" } = props;
  const text = useMemo(() => ({ ...DEFAULT_AUTOCOMPLETE_LABELS, ...props.labels }), [props.labels]);
  return (
    <div
      data-slot="autocomplete"
      className={cn("flex w-full flex-col gap-1.5", props.className)}
      style={props.style}
    >
      <AutocompleteLabel id={id} label={label} />
      <BaseAutocomplete.Root
        items={options}
        value={props.value}
        defaultValue={props.defaultValue}
        onValueChange={(next) => onValueChange?.(next)}
        open={props.open}
        defaultOpen={props.defaultOpen}
        onOpenChange={(next) => onOpenChange?.(next)}
        mode={mode}
        name={props.name}
        disabled={props.disabled}
        readOnly={props.readOnly}
        required={props.required}
        itemToStringValue={optionToString}
      >
        <AutocompleteControl
          id={id}
          ariaLabel={props["aria-label"]}
          describedBy={props.error || props.hint ? messageId : undefined}
          placeholder={props.placeholder}
          invalid={Boolean(props.error)}
          required={props.required}
          prefix={props.prefix}
          clearLabel={text.clear}
        />
        <AutocompletePopup emptyText={text.empty} />
      </BaseAutocomplete.Root>
      <AutocompleteFeedback id={messageId} hint={props.hint} error={props.error} />
    </div>
  );
};
