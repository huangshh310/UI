"use client";

/**
 * Combobox：支持关键词过滤、分组、头像/色点、动态创建、命中高亮、清空与多选可移除芯片的组合选择器。
 * 内置实时过滤、方向键高亮、多重选择芯片与完整的无障碍组合框语义。
 */
import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { cn } from "@matt-ui/utils";
import { useId, useMemo, useState, type KeyboardEvent } from "react";
import {
  ComboboxFeedback,
  ComboboxLabel,
  MultiChipsControl,
  SingleControl,
} from "./combobox-controls.js";
import { ComboboxPopup } from "./combobox-popup.js";
import {
  buildCreatedOption,
  groupComboboxOptions,
  hasExactComboboxMatch,
  matchComboboxOption,
} from "./combobox.helpers.js";
import type {
  ComboboxMultipleProps,
  ComboboxOption,
  ComboboxProps,
  ComboboxSingleProps,
  ComboboxSurface,
} from "./combobox.types.js";
import { comboboxGroupVariants } from "./combobox.variants.js";

const findOption = (options: readonly ComboboxOption[], val: string | null | undefined) =>
  val != null ? (options.find((item) => item.value === val) ?? null) : null;

const findOptions = (options: readonly ComboboxOption[], vals: readonly string[] | undefined) =>
  vals
    ? vals
        .map((val) => options.find((item) => item.value === val))
        .filter((item): item is ComboboxOption => Boolean(item))
    : [];

const SURFACE_DEFAULTS = {
  default: { size: "md" as const, radius: "md" as const, clearable: true, showFooter: false },
  clean: { size: "sm" as const, radius: "md" as const, clearable: false, showFooter: true },
  classic: { size: "md" as const, radius: "lg" as const, clearable: false, showFooter: true },
};

const normalizeConfig = (props: ComboboxProps) => {
  const surface: ComboboxSurface = props.surface ?? "default";
  const preset = SURFACE_DEFAULTS[surface];
  return {
    surface,
    placeholder: props.placeholder ?? "输入关键词搜索…",
    emptyText: props.emptyText ?? "没有匹配项",
    variant: props.variant ?? "default",
    size: props.size ?? preset.size,
    radius: props.radius ?? preset.radius,
    showSearchIcon: Boolean(props.showSearchIcon),
    loading: Boolean(props.loading),
    clearable: props.clearable ?? preset.clearable,
    showFooter: props.showFooter ?? preset.showFooter,
    invalid: Boolean(props.error),
    createLabel: props.createLabel ?? ((text: string) => `创建 “${text}”`),
  };
};

function useComboboxOptionsModel(
  baseOptions: readonly ComboboxOption[],
  query: string,
  creatable: boolean | undefined,
  createLabel: (text: string) => string,
) {
  const [createdOptions, setCreatedOptions] = useState<ComboboxOption[]>([]);
  const allOptions = useMemo(
    () => [...baseOptions, ...createdOptions],
    [baseOptions, createdOptions],
  );
  const { grouped, groups } = useMemo(() => groupComboboxOptions(allOptions), [allOptions]);
  const trimmed = query.trim();
  const canCreate = Boolean(creatable && trimmed && !hasExactComboboxMatch(allOptions, trimmed));
  const hasMatches = useMemo(
    () => allOptions.some((opt) => matchComboboxOption(opt, query)),
    [allOptions, query],
  );
  return {
    allOptions,
    grouped,
    rootItems: grouped ? groups : allOptions,
    canCreate,
    hasMatches,
    createActionLabel: canCreate ? createLabel(trimmed) : null,
    appendCreated: (opt: ComboboxOption) => setCreatedOptions((prev) => [...prev, opt]),
  };
}

function makeCreateKeyHandler(
  canCreate: boolean,
  hasMatches: boolean,
  onCreate: () => void,
): (e: KeyboardEvent<HTMLInputElement>) => void {
  return (e) => {
    if (e.key === "Enter" && canCreate && !hasMatches) {
      e.preventDefault();
      onCreate();
    }
  };
}

function useSingleComboboxState(props: ComboboxSingleProps) {
  const [query, setQuery] = useState("");
  const [innerValue, setInnerValue] = useState<string | null>(props.defaultValue ?? null);
  const config = normalizeConfig(props);
  const model = useComboboxOptionsModel(props.options, query, props.creatable, config.createLabel);
  const selectedOpt = findOption(
    model.allOptions,
    props.value !== undefined ? props.value : innerValue,
  );
  const commit = (nextVal: string | null) => {
    if (props.value === undefined) setInnerValue(nextVal);
    props.onValueChange?.(nextVal);
  };
  const handleCreate = () => {
    const created = buildCreatedOption(query, props.onCreate);
    model.appendCreated(created);
    commit(created.value);
    setQuery(created.label);
  };
  return { query, setQuery, config, model, selectedOpt, commit, handleCreate };
}

const SingleComboboxRoot = (props: ComboboxSingleProps & { describedBy?: string }) => {
  const inputId = useId();
  const s = useSingleComboboxState(props);
  return (
    <BaseCombobox.Root
      defaultOpen={props.defaultOpen}
      disabled={props.disabled}
      filter={matchComboboxOption}
      isItemEqualToValue={(a, b) => a?.value === b?.value}
      items={s.model.rootItems}
      name={props.name}
      onInputValueChange={(next) => {
        s.setQuery(next);
        props.onInputValueChange?.(next);
      }}
      onValueChange={(next) => s.commit(next?.value ?? null)}
      required={props.required}
      value={s.selectedOpt}
    >
      <ComboboxLabel htmlFor={inputId} label={props.label} />
      <SingleControl
        ariaLabel={props.label ? undefined : props["aria-label"]}
        clearable={s.config.clearable}
        describedBy={props.describedBy}
        groupClassName={comboboxGroupVariants(s.config)}
        id={inputId}
        invalid={s.config.invalid}
        onKeyDown={makeCreateKeyHandler(s.model.canCreate, s.model.hasMatches, s.handleCreate)}
        placeholder={s.config.placeholder}
        prefix={props.prefix}
        showSearchIcon={s.config.showSearchIcon}
      />
      <ComboboxPopup
        createActionLabel={s.model.createActionLabel}
        emptyText={s.config.emptyText}
        grouped={s.model.grouped}
        loading={s.config.loading}
        multiple={false}
        onCreateAction={s.handleCreate}
        query={s.query}
        radius={s.config.radius}
        selectedCount={s.selectedOpt ? 1 : 0}
        showFooter={s.config.showFooter}
        surface={s.config.surface}
      />
    </BaseCombobox.Root>
  );
};

function useMultipleComboboxState(props: ComboboxMultipleProps) {
  const [anchorEl, setAnchorEl] = useState<HTMLDivElement | null>(null);
  const [query, setQuery] = useState("");
  const [innerValues, setInnerValues] = useState<string[]>(props.defaultValue ?? []);
  const config = normalizeConfig(props);
  const model = useComboboxOptionsModel(props.options, query, props.creatable, config.createLabel);
  const currentVals = props.value !== undefined ? props.value : innerValues;
  const selectedOpts = findOptions(model.allOptions, currentVals);
  const commit = (nextVals: string[]) => {
    if (props.value === undefined) setInnerValues(nextVals);
    props.onValueChange?.(nextVals);
  };
  const handleCreate = () => {
    const created = buildCreatedOption(query, props.onCreate);
    model.appendCreated(created);
    commit([...currentVals, created.value]);
    setQuery("");
  };
  return {
    anchorEl,
    setAnchorEl,
    query,
    setQuery,
    config,
    model,
    selectedOpts,
    commit,
    handleCreate,
  };
}

const MultipleComboboxRoot = (props: ComboboxMultipleProps & { describedBy?: string }) => {
  const inputId = useId();
  const s = useMultipleComboboxState(props);
  const onKeyDown = makeCreateKeyHandler(s.model.canCreate, s.model.hasMatches, s.handleCreate);
  const handleInput = (next: string) => {
    s.setQuery(next);
    props.onInputValueChange?.(next);
  };
  return (
    <BaseCombobox.Root
      multiple
      defaultOpen={props.defaultOpen}
      disabled={props.disabled}
      filter={matchComboboxOption}
      inputValue={s.query}
      isItemEqualToValue={(a, b) => a?.value === b?.value}
      items={s.model.rootItems}
      name={props.name}
      onInputValueChange={handleInput}
      onValueChange={(next) => s.commit(next.map((item) => item.value))}
      required={props.required}
      value={s.selectedOpts}
    >
      <ComboboxLabel htmlFor={inputId} label={props.label} />
      <MultiChipsControl
        {...s.config}
        ariaLabel={props.label ? undefined : props["aria-label"]}
        describedBy={props.describedBy}
        groupClassName={comboboxGroupVariants(s.config)}
        id={inputId}
        maxVisibleTags={props.maxVisibleTags}
        onAnchorMount={s.setAnchorEl}
        onKeyDown={onKeyDown}
        prefix={props.prefix}
      />
      <ComboboxPopup
        {...s.config}
        anchorEl={s.anchorEl}
        createActionLabel={s.model.createActionLabel}
        grouped={s.model.grouped}
        multiple
        onCreateAction={s.handleCreate}
        query={s.query}
        selectedCount={s.selectedOpts.length}
      />
    </BaseCombobox.Root>
  );
};

export const Combobox = (props: ComboboxProps) => {
  const messageId = useId();
  const describedBy = props.error || props.hint ? messageId : undefined;
  return (
    <div
      data-slot="combobox"
      data-surface={props.surface ?? "default"}
      className={cn(
        "@container/cbx-field flex w-full max-w-xs flex-col gap-1.5 font-sans",
        props.className,
      )}
    >
      {props.multiple ? (
        <MultipleComboboxRoot {...props} describedBy={describedBy} />
      ) : (
        <SingleComboboxRoot {...props} describedBy={describedBy} />
      )}
      <ComboboxFeedback id={messageId} hint={props.hint} error={props.error} />
    </div>
  );
};
