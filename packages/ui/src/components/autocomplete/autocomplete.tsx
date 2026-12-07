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

export const Autocomplete = (props: AutocompleteProps) => {
  const id = useId();
  const messageId = `${id}-message`;
  const { options, label, value, defaultValue, onValueChange, mode = "list", className } = props;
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
        name={props.name}
        disabled={props.disabled}
        readOnly={props.readOnly}
        required={props.required}
        itemToStringValue={(item: AutocompleteOption) => item.label}
      >
        <AutocompleteControl
          id={id}
          ariaLabel={props["aria-label"]}
          describedBy={props.error || props.hint ? messageId : undefined}
          placeholder={props.placeholder ?? "输入关键词…"}
          invalid={Boolean(props.error)}
          prefix={props.prefix}
        />
        <AutocompletePopup emptyText={props.emptyText ?? "没有匹配建议"} />
      </BaseAutocomplete.Root>
      <AutocompleteFeedback id={messageId} hint={props.hint} error={props.error} />
    </div>
  );
};
