"use client";

/**
 * Filters 子部件：单条筛选胶囊（字段名 / 运算符切换 / 值编辑弹层 / 移除按钮）与添加筛选弹层。
 */
import { Popover } from "@base-ui/react/popover";
import { cn } from "@matt-ui/utils";
import { Check, ChevronDown, Plus, X } from "lucide-react";
import { useState } from "react";
import { getDefaultOperators, OPERATOR_LABELS } from "./filters-logic.js";
import type {
  FilterFieldConfig,
  FilterOperator,
  FilterRule,
  FiltersSize,
} from "./filters.types.js";
import {
  FILTER_OPTION_BTN_CLASS,
  FILTER_POPUP_CLASS,
  filterPillVariants,
} from "./filters.variants.js";

const OperatorPicker = ({
  field,
  operator,
  onSelect,
}: {
  field: FilterFieldConfig;
  operator: FilterOperator;
  onSelect: (op: FilterOperator) => void;
}) => {
  const [open, setOpen] = useState(false);
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        aria-label={`${field.label} 运算符：${OPERATOR_LABELS[operator]}`}
        className="inline-flex cursor-pointer items-center border-0 border-r border-solid border-border/75 bg-muted/35 px-2 font-sans text-inherit text-muted-foreground transition-colors hover:bg-accent hover:text-foreground outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset"
      >
        {OPERATOR_LABELS[operator]}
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
                onClick={() => {
                  onSelect(op);
                  setOpen(false);
                }}
                className={FILTER_OPTION_BTN_CLASS}
              >
                <span>{OPERATOR_LABELS[op]}</span>
                {op === operator && <Check aria-hidden="true" className="size-3.5 text-info" />}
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
}: {
  field: FilterFieldConfig;
  value: string;
  onChange: (next: string) => void;
  onClose: () => void;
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
          {opt.value === value && <Check aria-hidden="true" className="size-3.5 text-info" />}
        </button>
      ))}
    </div>
  ) : (
    <div className="p-1">
      <input
        type={field.type === "number" ? "number" : "text"}
        aria-label={`编辑 ${field.label} 筛选值`}
        value={value}
        placeholder={field.placeholder ?? "输入筛选值…"}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") onClose();
        }}
        className="box-border h-8 w-44 rounded-lg border border-solid border-input bg-background px-2.5 font-sans text-xs text-foreground outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring"
      />
    </div>
  );

const formatRuleValue = (field: FilterFieldConfig, value: string) => {
  if (field.type === "select") {
    return field.options?.find((opt) => opt.value === value)?.label ?? "选择值";
  }
  return value || field.placeholder || "输入值";
};

const ValueEditor = ({
  field,
  value,
  onChange,
}: {
  field: FilterFieldConfig;
  value: string;
  onChange: (next: string) => void;
}) => {
  const [open, setOpen] = useState(false);
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger className="inline-flex max-w-40 cursor-pointer items-center gap-1 border-0 border-r border-solid border-border/75 bg-transparent px-2.5 font-sans text-inherit font-medium text-foreground transition-colors hover:bg-accent outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset">
        <span className={cn("truncate", !value && "font-normal text-muted-foreground")}>
          {formatRuleValue(field, value)}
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
}: {
  rule: FilterRule;
  field: FilterFieldConfig;
  size: FiltersSize;
  onUpdate: (patch: Partial<FilterRule>) => void;
  onRemove: () => void;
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
    />
    <ValueEditor field={field} value={rule.value} onChange={(value) => onUpdate({ value })} />
    <button
      type="button"
      aria-label={`移除 ${field.label} 筛选`}
      onClick={onRemove}
      className="inline-flex cursor-pointer items-center justify-center border-0 bg-transparent px-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset"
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
  label,
  size,
  onAdd,
}: {
  fields: FilterFieldConfig[];
  label: string;
  size: FiltersSize;
  onAdd: (field: FilterFieldConfig) => void;
}) => {
  const [open, setOpen] = useState(false);
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        className={cn(
          "box-border inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-dashed border-border bg-card font-sans font-medium text-foreground transition-colors duration-(--ui-duration-fast) hover:border-signal/55 hover:bg-signal/[0.06] outline-none focus-visible:ring-2 focus-visible:ring-ring",
          size === "sm" ? "h-7 px-2.5 text-[11px]" : "h-8 px-3 text-xs",
        )}
      >
        <Plus aria-hidden="true" className="size-3.5 text-info" />
        <span>{label}</span>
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
