"use client";

/**
 * Select：标准下拉选择器，支持单选、多选芯片、分组、清除和表单集成。
 * 内置完整的方向键导航、首字母快速检索、滚动锁定与关闭后焦点恢复。
 */
import { Select as BaseSelect } from "@base-ui/react/select";
import { cn } from "@matt-ui/utils";
import { ChevronDown, X } from "lucide-react";
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  type ReactNode,
  type RefCallback,
} from "react";
import { SelectDropdown } from "./select-dropdown.js";
import type {
  SelectLabels,
  SelectMultipleProps,
  SelectProps,
  SelectSingleProps,
} from "./select.types.js";
import {
  MultipleValueView,
  PlaceholderView,
  SingleValueView,
  useMultipleValue,
  useSingleValue,
} from "./select-value.js";
import { DEFAULT_SELECT_LABELS, selectTriggerVariants } from "./select.variants.js";

/** 内部透传的解析结果：描述 id 与合并后的文案 */
interface ResolvedExtras {
  describedBy?: string;
  text: SelectLabels;
}

const ClearButton = ({ label, onClear }: { label: string; onClear: () => void }) => (
  <button
    type="button"
    data-slot="select-clear"
    aria-label={label}
    onClick={onClear}
    className="absolute top-1/2 right-8 inline-flex size-4.5 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-solid"
  >
    <X aria-hidden="true" className="size-3" />
  </button>
);

const FieldFeedback = ({ id, hint, error }: { id: string; hint?: string; error?: string }) => {
  if (error) {
    return (
      <p id={id} role="alert" className="m-0 text-xs text-destructive">
        {error}
      </p>
    );
  }
  if (hint) {
    return (
      <p id={id} className="m-0 text-xs text-muted-foreground">
        {hint}
      </p>
    );
  }
  return null;
};

interface TriggerShellProps {
  bindTrigger: RefCallback<HTMLButtonElement>;
  triggerClassName: string;
  ariaLabel?: string;
  describedBy?: string;
  invalid: boolean;
  showClear: boolean;
  clearLabel: string;
  onClear: () => void;
  valueNode: ReactNode;
}

const SelectTriggerShell = ({ bindTrigger, ...props }: TriggerShellProps) => (
  <div className="relative flex w-full items-center">
    <BaseSelect.Trigger
      ref={bindTrigger}
      aria-label={props.ariaLabel}
      aria-describedby={props.describedBy}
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
    {props.showClear && <ClearButton label={props.clearLabel} onClear={props.onClear} />}
  </div>
);

const useSelectTrigger = (controlled: boolean, onReset: () => void) => {
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const onResetRef = useRef(onReset);
  useEffect(() => {
    onResetRef.current = onReset;
  }, [onReset]);
  const bindTrigger = useCallback((el: HTMLButtonElement | null) => {
    triggerRef.current = el;
  }, []);
  const focusTrigger = useCallback(() => triggerRef.current?.focus(), []);
  useEffect(() => {
    const form = triggerRef.current?.closest("form");
    if (!form || controlled) return;
    const listener = () => onResetRef.current();
    form.addEventListener("reset", listener);
    return () => form.removeEventListener("reset", listener);
  }, [controlled]);
  return { bindTrigger, focusTrigger };
};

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

const SelectLabel = ({ label }: { label?: string }) =>
  label ? (
    <BaseSelect.Label className="text-[13px] font-medium tracking-tight text-foreground">
      {label}
    </BaseSelect.Label>
  ) : null;

const SelectSurface = ({
  props,
  cfg,
  bindTrigger,
  multiple,
  selectedCount,
  showClear,
  onClear,
  valueNode,
}: {
  props: SelectProps & ResolvedExtras;
  cfg: ReturnType<typeof normalizeConfig>;
  bindTrigger: RefCallback<HTMLButtonElement>;
  multiple: boolean;
  selectedCount: number;
  showClear: boolean;
  onClear: () => void;
  valueNode: ReactNode;
}) => (
  <>
    <SelectLabel label={props.label} />
    <SelectTriggerShell
      bindTrigger={bindTrigger}
      triggerClassName={selectTriggerVariants(cfg)}
      ariaLabel={props.label ? undefined : props["aria-label"]}
      describedBy={props.describedBy}
      invalid={cfg.invalid}
      showClear={showClear}
      clearLabel={props.text.clear}
      onClear={onClear}
      valueNode={valueNode}
    />
    <SelectDropdown
      options={props.options}
      radius={cfg.radius}
      tone={cfg.tone}
      motion={cfg.motion}
      multiple={multiple}
      selectedCount={selectedCount}
      labels={props.text}
      emptyState={props.emptyState}
      onClearAll={multiple ? onClear : undefined}
      popupHeader={props.popupHeader}
      popupFooter={props.popupFooter}
    />
  </>
);

const SingleSelect = (props: SelectSingleProps & ResolvedExtras) => {
  const cfg = normalizeConfig(props);
  const { current, update } = useSingleValue(props);
  const { bindTrigger, focusTrigger } = useSelectTrigger(props.value !== undefined, () =>
    update(props.defaultValue ?? null),
  );
  const items = props.options.map(({ value, label }) => ({ value, label }));
  const selected = current !== null ? props.options.find((o) => o.value === current) : undefined;
  const clear = () => {
    update(null);
    focusTrigger();
  };

  return (
    <BaseSelect.Root
      items={items}
      value={current}
      name={props.name}
      required={props.required}
      disabled={props.disabled}
      onValueChange={(next) => update(next === null ? null : String(next))}
    >
      <SelectSurface
        props={props}
        cfg={cfg}
        bindTrigger={bindTrigger}
        multiple={false}
        selectedCount={current !== null ? 1 : 0}
        showClear={Boolean(cfg.clearable && !props.disabled && current != null)}
        onClear={clear}
        valueNode={
          selected ? (
            <SingleValueView option={selected} showDescription={cfg.showDescription} />
          ) : (
            <PlaceholderView placeholder={cfg.placeholder} prefix={props.prefix} />
          )
        }
      />
    </BaseSelect.Root>
  );
};

const MultipleSelect = (props: SelectMultipleProps & ResolvedExtras) => {
  const cfg = normalizeConfig(props);
  const { current, update } = useMultipleValue(props);
  const { bindTrigger, focusTrigger } = useSelectTrigger(props.value !== undefined, () =>
    update(props.defaultValue ?? []),
  );
  const optionMap = new Map(props.options.map((o) => [o.value, o]));
  const items = props.options.map(({ value, label }) => ({ value, label }));
  const clear = () => {
    update([]);
    focusTrigger();
  };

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
      <SelectSurface
        props={props}
        cfg={cfg}
        bindTrigger={bindTrigger}
        multiple
        selectedCount={current.length}
        showClear={Boolean(cfg.clearable && !props.disabled && current.length > 0)}
        onClear={clear}
        valueNode={
          <MultipleValueView
            selected={current}
            optionMap={optionMap}
            placeholder={cfg.placeholder}
            prefix={props.prefix}
            maxTagCount={props.maxTagCount ?? 3}
          />
        }
      />
    </BaseSelect.Root>
  );
};

export const Select = (props: SelectProps) => {
  const messageId = useId();
  const describedBy = props.error || props.hint ? messageId : undefined;
  const text = useMemo(() => ({ ...DEFAULT_SELECT_LABELS, ...props.labels }), [props.labels]);
  return (
    <div
      data-slot="select"
      className={cn("flex w-full max-w-xs flex-col gap-1.5 font-sans", props.className)}
    >
      {props.multiple ? (
        <MultipleSelect {...props} describedBy={describedBy} text={text} />
      ) : (
        <SingleSelect {...props} describedBy={describedBy} text={text} />
      )}
      <FieldFeedback id={messageId} hint={props.hint} error={props.error} />
    </div>
  );
};
