"use client";

/**
 * Combobox：支持关键词过滤、分组、头像/色点、动态创建、命中高亮、清空与多选可移除芯片的组合选择器。
 * 内置实时过滤、方向键高亮、多重选择芯片与完整的无障碍组合框语义。
 */
import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { cn } from "@matt-ui/utils";
import { useId, useMemo, useState, type KeyboardEvent } from "react";
import { DEFAULT_COMBOBOX_LABELS, normalizeComboboxConfig } from "./combobox.model.js";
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
  ComboboxLabels,
  ComboboxMultipleProps,
  ComboboxOption,
  ComboboxProps,
  ComboboxSingleProps,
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

function useComboboxOptionsModel(
  baseOptions: readonly ComboboxOption[],
  query: string,
  creatable: boolean | undefined,
  createLabel: ComboboxLabels["create"],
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

type RootExtras = { describedBy?: string; text: ComboboxLabels };

const sharedRootProps = (props: ComboboxSingleProps | ComboboxMultipleProps) => ({
  open: props.open,
  defaultOpen: props.defaultOpen,
  onOpenChange: (next: boolean) => props.onOpenChange?.(next),
  disabled: props.disabled,
  readOnly: props.readOnly,
  filter: matchComboboxOption,
  isItemEqualToValue: (a: ComboboxOption | null, b: ComboboxOption | null) => a?.value === b?.value,
  name: props.name,
  required: props.required,
});

function useSingleComboboxState(props: ComboboxSingleProps & RootExtras) {
  const [query, setQuery] = useState("");
  const [innerValue, setInnerValue] = useState<string | null>(props.defaultValue ?? null);
  const config = normalizeComboboxConfig(props, props.text);
  const model = useComboboxOptionsModel(props.options, query, props.creatable, props.text.create);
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

const SingleComboboxRoot = (props: ComboboxSingleProps & RootExtras) => {
  const inputId = useId();
  const s = useSingleComboboxState(props);
  return (
    <BaseCombobox.Root
      {...sharedRootProps(props)}
      items={s.model.rootItems}
      onInputValueChange={(next) => {
        s.setQuery(next);
        props.onInputValueChange?.(next);
      }}
      onValueChange={(next) => s.commit(next?.value ?? null)}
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
        labels={s.config.labels}
        onKeyDown={makeCreateKeyHandler(s.model.canCreate, s.model.hasMatches, s.handleCreate)}
        placeholder={s.config.placeholder}
        prefix={props.prefix}
        showSearchIcon={s.config.showSearchIcon}
      />
      <ComboboxPopup
        createActionLabel={s.model.createActionLabel}
        labels={s.config.labels}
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

function useMultipleComboboxState(props: ComboboxMultipleProps & RootExtras) {
  const [anchorEl, setAnchorEl] = useState<HTMLDivElement | null>(null);
  const [query, setQuery] = useState("");
  const [innerValues, setInnerValues] = useState<string[]>(props.defaultValue ?? []);
  const config = normalizeComboboxConfig(props, props.text);
  const model = useComboboxOptionsModel(props.options, query, props.creatable, props.text.create);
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

const MultipleComboboxRoot = (props: ComboboxMultipleProps & RootExtras) => {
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
      {...sharedRootProps(props)}
      inputValue={s.query}
      items={s.model.rootItems}
      onInputValueChange={handleInput}
      onValueChange={(next) => s.commit(next.map((item) => item.value))}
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
  const text = useMemo(() => ({ ...DEFAULT_COMBOBOX_LABELS, ...props.labels }), [props.labels]);
  return (
    <div
      data-slot="combobox"
      data-surface={props.surface ?? "default"}
      data-readonly={props.readOnly ? "" : undefined}
      style={props.style}
      className={cn(
        "@container/cbx-field flex w-full max-w-xs flex-col gap-1.5 font-sans",
        props.className,
      )}
    >
      {props.multiple ? (
        <MultipleComboboxRoot {...props} describedBy={describedBy} text={text} />
      ) : (
        <SingleComboboxRoot {...props} describedBy={describedBy} text={text} />
      )}
      <ComboboxFeedback id={messageId} hint={props.hint} error={props.error} />
    </div>
  );
};
