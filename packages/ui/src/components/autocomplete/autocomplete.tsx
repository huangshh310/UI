"use client";

/**
 * Autocomplete：以输入文本为值的搜索建议框。
 * 与 Combobox 不同，它不把候选项当作表单选中值；点击建议只是补全当前输入。
 * 建议项由使用者通过 options 提供，组件不内置任何建议数据。
 */
import { Autocomplete as BaseAutocomplete } from "@base-ui/react/autocomplete";
import { cn } from "@matt-ui/utils";
import { useId, useMemo } from "react";
import { AutocompleteControl } from "./autocomplete-control.js";
import { AutocompleteFeedback } from "./autocomplete-feedback.js";
import { AutocompletePopup } from "./autocomplete-popup.js";
import { DEFAULT_AUTOCOMPLETE_LABELS } from "./autocomplete.model.js";
import type { AutocompleteOption, AutocompleteProps } from "./autocomplete.types.js";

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
