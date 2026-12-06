"use client";

/**
 * Select：标准下拉选择器，支持单选、多选芯片、分组、清除和表单集成。
 * 内置完整的方向键导航、首字母快速检索、滚动锁定与关闭后焦点恢复。
 */
import { Select as BaseSelect } from "@base-ui/react/select";
import { cn } from "@matt-ui/utils";
import { ChevronDown, X } from "lucide-react";
import type { ReactNode } from "react";
import { SelectDropdown } from "./select-dropdown.js";
import type { SelectMultipleProps, SelectProps, SelectSingleProps } from "./select.types.js";
import {
  MultipleValueView,
  PlaceholderView,
  SingleValueView,
  useMultipleValue,
  useSingleValue,
} from "./select-value.js";
import { selectTriggerVariants } from "./select.variants.js";

const ClearButton = ({ onClear }: { onClear: () => void }) => (
  <button
    type="button"
    aria-label="清空选择"
    onClick={onClear}
    className="absolute top-1/2 right-8 inline-flex size-4.5 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-solid"
  >
    <X aria-hidden="true" className="size-3" />
  </button>
);

const FieldFeedback = ({ hint, error }: { hint?: string; error?: string }) => {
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

interface TriggerShellProps {
  triggerClassName: string;
  ariaLabel?: string;
  invalid: boolean;
  showClear: boolean;
  onClear: () => void;
  valueNode: ReactNode;
}

const SelectTriggerShell = (props: TriggerShellProps) => (
  <div className="relative flex w-full items-center">
    <BaseSelect.Trigger
      aria-label={props.ariaLabel}
      aria-invalid={props.invalid ? true : undefined}
      className={cn(props.triggerClassName, props.showClear && "pr-14")}
    >
      <BaseSelect.Value className="min-w-0 flex-1">{props.valueNode}</BaseSelect.Value>
      <BaseSelect.Icon className="inline-flex shrink-0 text-muted-foreground/80">
        <ChevronDown
          aria-hidden="true"
          className="size-3.5 transition-transform duration-(--ui-duration-normal) ease-out group-data-popup-open:rotate-180"
        />
      </BaseSelect.Icon>
    </BaseSelect.Trigger>
    {props.showClear && <ClearButton onClear={props.onClear} />}
  </div>
);

const normalizeConfig = (props: SelectProps) => ({
  placeholder: props.placeholder ?? "请选择…",
  variant: props.variant ?? "default",
  size: props.size ?? "md",
  radius: props.radius ?? "md",
  tone: props.tone ?? "default",
  showDescription: props.showSelectedDescription ?? false,
  clearable: props.clearable ?? false,
  invalid: Boolean(props.error),
  motion: props.motion ?? "standard",
});

const SingleSelect = (props: SelectSingleProps) => {
  const config = normalizeConfig(props);
  const { current, update } = useSingleValue(props);
  const optionMap = new Map(props.options.map((option) => [option.value, option]));
  const items = props.options.map(({ value, label }) => ({ value, label }));
  const selectedOption = current ? optionMap.get(current) : undefined;

  return (
    <BaseSelect.Root
      items={items}
      value={current}
      name={props.name}
      required={props.required}
      disabled={props.disabled}
      onValueChange={(next) => update(next === null ? null : String(next))}
    >
      {props.label && (
        <BaseSelect.Label className="text-[13px] font-medium tracking-tight text-foreground">
          {props.label}
        </BaseSelect.Label>
      )}
      <SelectTriggerShell
        triggerClassName={selectTriggerVariants(config)}
        ariaLabel={props.label ? undefined : props["aria-label"]}
        invalid={config.invalid}
        showClear={Boolean(config.clearable && !props.disabled && current != null)}
        onClear={() => update(null)}
        valueNode={
          selectedOption ? (
            <SingleValueView option={selectedOption} showDescription={config.showDescription} />
          ) : (
            <PlaceholderView placeholder={config.placeholder} prefix={props.prefix} />
          )
        }
      />
      <SelectDropdown
        options={props.options}
        radius={config.radius}
        tone={config.tone}
        motion={config.motion}
        multiple={false}
        selectedCount={current ? 1 : 0}
        popupHeader={props.popupHeader}
        popupFooter={props.popupFooter}
      />
    </BaseSelect.Root>
  );
};

const MultipleSelect = (props: SelectMultipleProps) => {
  const config = normalizeConfig(props);
  const { current, update } = useMultipleValue(props);
  const optionMap = new Map(props.options.map((option) => [option.value, option]));
  const items = props.options.map(({ value, label }) => ({ value, label }));

  return (
    <BaseSelect.Root
      multiple
      items={items}
      value={current}
      name={props.name}
      required={props.required}
      disabled={props.disabled}
      onValueChange={(next) => update(next.map(String))}
    >
      {props.label && (
        <BaseSelect.Label className="text-[13px] font-medium tracking-tight text-foreground">
          {props.label}
        </BaseSelect.Label>
      )}
      <SelectTriggerShell
        triggerClassName={selectTriggerVariants(config)}
        ariaLabel={props.label ? undefined : props["aria-label"]}
        invalid={config.invalid}
        showClear={Boolean(config.clearable && !props.disabled && current.length > 0)}
        onClear={() => update([])}
        valueNode={
          <MultipleValueView
            selected={current}
            optionMap={optionMap}
            placeholder={config.placeholder}
            prefix={props.prefix}
            maxTagCount={props.maxTagCount ?? 3}
          />
        }
      />
      <SelectDropdown
        options={props.options}
        radius={config.radius}
        tone={config.tone}
        motion={config.motion}
        multiple
        selectedCount={current.length}
        onClearAll={() => update([])}
        popupHeader={props.popupHeader}
        popupFooter={props.popupFooter}
      />
    </BaseSelect.Root>
  );
};

export const Select = (props: SelectProps) => (
  <div
    data-slot="select"
    className={cn("flex w-full max-w-xs flex-col gap-1.5 font-sans", props.className)}
  >
    {props.multiple ? <MultipleSelect {...props} /> : <SingleSelect {...props} />}
    <FieldFeedback hint={props.hint} error={props.error} />
  </div>
);
