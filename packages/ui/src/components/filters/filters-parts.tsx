"use client";

/**
 * Filters 子部件：单条筛选胶囊（字段名 / 运算符切换 / 值编辑弹层 / 移除按钮）与添加筛选弹层。
 */
import { Popover } from "@base-ui/react/popover";
import { cn } from "@matt-ui/utils";
import { Check, ChevronDown, Plus, X } from "lucide-react";
import { useState } from "react";
import { getDefaultOperators, operatorLabel } from "./filters-logic.js";
import type {
  FilterFieldConfig,
  FilterOperator,
  FilterRule,
  FiltersLabels,
  FiltersSize,
} from "./filters.types.js";
import {
  FILTER_OPTION_BTN_CLASS,
  FILTER_POPUP_CLASS,
  filterPillVariants,
} from "./filters.variants.js";

/** 胶囊内各部件共享的文案与禁用状态 */
export interface FilterPartView {
  labels: FiltersLabels;
  disabled: boolean;
}

interface OperatorPickerProps {
  field: FilterFieldConfig;
  operator: FilterOperator;
  onSelect: (op: FilterOperator) => void;
  view: FilterPartView;
}

const OperatorPicker = ({ field, operator, onSelect, view }: OperatorPickerProps) => {
  const [open, setOpen] = useState(false);
  const current = operatorLabel(operator, view.labels);
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        aria-label={view.labels.operatorTrigger(field.label, current)}
        disabled={view.disabled}
        className="inline-flex cursor-pointer items-center border-0 border-r border-solid border-border/75 bg-muted/35 px-2 font-sans text-inherit text-foreground/80 transition-colors hover:bg-accent hover:text-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60"
      >
        {current}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner
          sideOffset={6}
          align="start"
          className="z-(--ui-z-popover) outline-none"
        >
          <Popover.Popup className={FILTER_POPUP_CLASS}>
            {getDefaultOperators(field).map((op) => (
              <button
                key={op}
                type="button"
                onClick={() => (onSelect(op), setOpen(false))}
                className={FILTER_OPTION_BTN_CLASS}
              >
                <span>{operatorLabel(op, view.labels)}</span>
                {op === operator && (
                  <Check aria-hidden="true" className="size-3.5 text-foreground" />
                )}
              </button>
            ))}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
};

const ValuePopupBody = ({
  field,
  value,
  onChange,
  onClose,
  labels,
}: {
  field: FilterFieldConfig;
  value: string;
  onChange: (next: string) => void;
  onClose: () => void;
  labels: FiltersLabels;
}) =>
  field.type === "select" ? (
    <div className="flex flex-col gap-0.5">
      {(field.options ?? []).map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => {
            onChange(opt.value);
            onClose();
          }}
          className={FILTER_OPTION_BTN_CLASS}
        >
          <span>{opt.label}</span>
          {opt.value === value && <Check aria-hidden="true" className="size-3.5 text-foreground" />}
        </button>
      ))}
    </div>
  ) : (
    <div className="p-1">
      <input
        type={field.type === "number" ? "number" : "text"}
        aria-label={labels.editValue(field.label)}
        value={value}
        placeholder={field.placeholder ?? labels.valuePlaceholder}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") onClose();
        }}
        className="box-border h-8 w-44 rounded-lg border border-solid border-border bg-background px-2.5 font-sans text-xs text-foreground outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
      />
    </div>
  );

const formatRuleValue = (field: FilterFieldConfig, value: string, labels: FiltersLabels) => {
  if (field.type === "select") {
    return field.options?.find((opt) => opt.value === value)?.label ?? labels.selectValue;
  }
  return value || field.placeholder || labels.inputValue;
};

const ValueEditor = ({
  field,
  value,
  onChange,
  view,
}: {
  field: FilterFieldConfig;
  value: string;
  onChange: (next: string) => void;
  view: FilterPartView;
}) => {
  const [open, setOpen] = useState(false);
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        disabled={view.disabled}
        className="inline-flex max-w-40 cursor-pointer items-center gap-1 border-0 border-r border-solid border-border/75 bg-transparent px-2.5 font-sans text-inherit font-medium text-foreground transition-colors hover:bg-accent outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span className={cn("truncate", !value && "font-normal text-muted-foreground")}>
          {formatRuleValue(field, value, view.labels)}
        </span>
        <ChevronDown aria-hidden="true" className="size-3 shrink-0 text-muted-foreground" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner
          sideOffset={6}
          align="start"
          className="z-(--ui-z-popover) outline-none"
        >
          <Popover.Popup className={FILTER_POPUP_CLASS}>
            <ValuePopupBody
              field={field}
              value={value}
              onChange={onChange}
              onClose={() => setOpen(false)}
              labels={view.labels}
            />
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
};

export const FilterPill = ({
  rule,
  field,
  size,
  onUpdate,
  onRemove,
  view,
}: {
  rule: FilterRule;
  field: FilterFieldConfig;
  size: FiltersSize;
  onUpdate: (patch: Partial<FilterRule>) => void;
  onRemove: () => void;
  view: FilterPartView;
}) => (
  <div data-slot="filter-pill" className={filterPillVariants({ size })}>
    <span className="inline-flex items-center gap-1.5 border-r border-solid border-border/75 bg-muted/45 px-2.5 font-medium text-foreground">
      {field.icon && (
        <span
          aria-hidden="true"
          className="inline-flex size-3.5 items-center text-muted-foreground"
        >
          {field.icon}
        </span>
      )}
      <span>{field.label}</span>
    </span>
    <OperatorPicker
      field={field}
      operator={rule.operator}
      onSelect={(operator) => onUpdate({ operator })}
      view={view}
    />
    <ValueEditor
      field={field}
      value={rule.value}
      onChange={(value) => onUpdate({ value })}
      view={view}
    />
    <button
      type="button"
      aria-label={view.labels.remove(field.label)}
      disabled={view.disabled}
      onClick={onRemove}
      className="inline-flex cursor-pointer items-center justify-center border-0 bg-transparent px-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60"
    >
      <X aria-hidden="true" className="size-3.5" />
    </button>
  </div>
);

const FieldMenuOption = ({ field, onPick }: { field: FilterFieldConfig; onPick: () => void }) => (
  <button type="button" onClick={onPick} className={FILTER_OPTION_BTN_CLASS}>
    <span className="inline-flex items-center gap-2">
      {field.icon && (
        <span
          aria-hidden="true"
          className="inline-flex size-3.5 items-center text-muted-foreground"
        >
          {field.icon}
        </span>
      )}
      <span>{field.label}</span>
    </span>
  </button>
);

export const AddFilterMenu = ({
  fields,
  size,
  onAdd,
  view,
}: {
  fields: FilterFieldConfig[];
  size: FiltersSize;
  onAdd: (field: FilterFieldConfig) => void;
  view: FilterPartView;
}) => {
  const [open, setOpen] = useState(false);
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        disabled={view.disabled}
        className={cn(
          "box-border inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-dashed border-border bg-card font-sans font-medium text-foreground transition-colors duration-(--ui-duration-fast) hover:border-foreground/30 hover:bg-secondary/55 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60",
          size === "sm" ? "h-7 px-2.5 text-[11px]" : "h-8 px-3 text-xs",
        )}
      >
        <Plus aria-hidden="true" className="size-3.5 text-muted-foreground" />
        <span>{view.labels.add}</span>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner
          sideOffset={6}
          align="start"
          className="z-(--ui-z-popover) outline-none"
        >
          <Popover.Popup className={FILTER_POPUP_CLASS}>
            {fields.map((field) => (
              <FieldMenuOption
                key={field.key}
                field={field}
                onPick={() => {
                  onAdd(field);
                  setOpen(false);
                }}
              />
            ))}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
};
