// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * Filters：结构化多条件筛选胶囊条，支持字段追加、运算符切换、弹层值编辑与一键清空。
 */

import { cn } from "@/lib/utils";
import { Popover } from "@base-ui/react/popover";
import { cva } from "class-variance-authority";
import { Check, ChevronDown, Plus, X } from "lucide-react";
import { type ComponentProps, type ReactNode, useMemo, useRef, useState } from "react";

export const DEFAULT_FILTERS_LABELS: FiltersLabels = {
  add: "添加筛选",
  clear: "清空筛选",
  operatorIs: "是",
  operatorIsNot: "不是",
  operatorContains: "包含",
  operatorGt: "大于",
  operatorLt: "小于",
  operatorTrigger: (field, operator) => `${field} 运算符：${operator}`,
  editValue: (field) => `编辑 ${field} 筛选值`,
  valuePlaceholder: "输入筛选值…",
  selectValue: "选择值",
  inputValue: "输入值",
  remove: (field) => `移除 ${field} 筛选`,
};

export const filterPillVariants = cva(
  "inline-flex items-stretch overflow-hidden rounded-full border border-solid border-border/90 bg-card font-sans text-foreground shadow-[inset_0_1px_0_var(--ui-specular),0_1px_3px_color-mix(in_oklab,var(--ui-shadow-color)_6%,transparent)]",
  {
    variants: {
      size: {
        default: "h-8 text-xs",
        sm: "h-7 text-[11px]",
      },
    },
    defaultVariants: {
      size: "default",
    },
  },
);

export const FILTER_POPUP_CLASS =
  "min-w-44 rounded-xl border border-solid border-border/85 bg-popover p-1.5 text-popover-foreground shadow-[0_14px_34px_-12px_rgba(0,0,0,0.2)] backdrop-blur-xl outline-none transition-[opacity,transform] duration-(--ui-duration-fast) data-starting-style:scale-[0.98] data-starting-style:opacity-0 data-ending-style:scale-[0.98] data-ending-style:opacity-0 motion-reduce:transition-none dark:border-white/12 dark:shadow-[0_18px_42px_-12px_rgba(0,0,0,0.72)]";

export const FILTER_OPTION_BTN_CLASS =
  "flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border-0 bg-transparent px-2.5 py-1.5 text-left font-sans text-xs text-foreground transition-colors duration-(--ui-duration-instant) hover:bg-accent outline-none focus-visible:ring-1 focus-visible:ring-ring";
export type FilterOperator = "is" | "is_not" | "contains" | "gt" | "lt";

export interface FilterOption {
  value: string;
  label: string;
}

export interface FilterFieldConfig {
  /** 字段唯一标识 */
  key: string;
  /** 字段展示名称 */
  label: string;
  /** 字段值类型：单选枚举、文本或数值 */
  type: "select" | "text" | "number";
  /** 可选前导图标 */
  icon?: ReactNode;
  /** type="select" 时的可选项 */
  options?: FilterOption[];
  /** 允许的运算符，未传时按字段类型自动推导 */
  operators?: FilterOperator[];
  /** 文本/数值输入占位提示，未传时使用 labels.valuePlaceholder */
  placeholder?: string;
}

export interface FilterRule {
  id: string;
  field: string;
  operator: FilterOperator;
  value: string;
}

export type FiltersSize = "default" | "sm";

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface FiltersLabels {
  /** 添加筛选按钮 */
  add: string;
  /** 清空筛选按钮 */
  clear: string;
  /** 运算符「是」 */
  operatorIs: string;
  /** 运算符「不是」 */
  operatorIsNot: string;
  /** 运算符「包含」 */
  operatorContains: string;
  /** 运算符「大于」 */
  operatorGt: string;
  /** 运算符「小于」 */
  operatorLt: string;
  /** 运算符切换按钮的可访问名称 */
  operatorTrigger: (field: string, operator: string) => string;
  /** 值输入框的可访问名称 */
  editValue: (field: string) => string;
  /** 值输入框的默认占位提示 */
  valuePlaceholder: string;
  /** 枚举字段尚未选值时胶囊中的提示 */
  selectValue: string;
  /** 文本/数值字段尚未输入时胶囊中的提示 */
  inputValue: string;
  /** 移除按钮的可访问名称 */
  remove: (field: string) => string;
}

export interface FiltersProps extends Omit<ComponentProps<"div">, "children"> {
  /** 可筛选字段定义列表 */
  fields: FilterFieldConfig[];
  /** 受控筛选规则数组 */
  rules?: FilterRule[];
  /** 非受控初始筛选规则 */
  defaultRules?: FilterRule[];
  /** 规则变更回调 */
  onRulesChange?: (rules: FilterRule[]) => void;
  /** 胶囊尺寸规格 */
  size?: FiltersSize;
  /** 禁用全部添加、编辑、移除与清空操作 */
  disabled?: boolean;
  /** 覆盖组件内部文案 */
  labels?: Partial<FiltersLabels>;
}
const OPERATOR_LABEL_KEYS = {
  is: "operatorIs",
  is_not: "operatorIsNot",
  contains: "operatorContains",
  gt: "operatorGt",
  lt: "operatorLt",
} as const satisfies Record<FilterOperator, keyof FiltersLabels>;

/** 按 labels 取运算符的展示文案 */
const operatorLabel = (operator: FilterOperator, labels: FiltersLabels): string =>
  labels[OPERATOR_LABEL_KEYS[operator]];

const getDefaultOperators = (field: FilterFieldConfig): FilterOperator[] => {
  if (field.operators && field.operators.length > 0) return field.operators;
  if (field.type === "select") return ["is", "is_not"];
  if (field.type === "number") return ["gt", "lt", "is"];
  return ["contains", "is", "is_not"];
};

const createRuleForField = (field: FilterFieldConfig, seq: number): FilterRule => ({
  id: `${field.key}-${seq}`,
  field: field.key,
  operator: getDefaultOperators(field)[0] ?? "is",
  value: field.type === "select" ? (field.options?.[0]?.value ?? "") : "",
});

const matchesRule = (raw: string | number | undefined, rule: FilterRule): boolean => {
  if (rule.value.trim() === "") return true;
  if (raw === undefined) return false;
  const target = rule.value.trim();
  const str = String(raw);
  if (rule.operator === "is") return str.toLowerCase() === target.toLowerCase();
  if (rule.operator === "is_not") return str.toLowerCase() !== target.toLowerCase();
  if (rule.operator === "contains") return str.toLowerCase().includes(target.toLowerCase());
  const numVal = Number(raw);
  const numTarget = Number(target);
  if (Number.isNaN(numVal) || Number.isNaN(numTarget)) return true;
  return rule.operator === "gt" ? numVal > numTarget : numVal < numTarget;
};

/** 按多条筛选规则执行 AND 组合过滤 */
export const applyFilterRules = <T,>(
  items: readonly T[],
  rules: readonly FilterRule[],
  getFieldValue: (item: T, fieldKey: string) => string | number | undefined,
): T[] => {
  if (rules.length === 0) return [...items];
  return items.filter((item) =>
    rules.every((rule) => matchesRule(getFieldValue(item, rule.field), rule)),
  );
};
/** 胶囊内各部件共享的文案与禁用状态 */
interface FilterPartView {
  labels: FiltersLabels;
  disabled: boolean;
}

const OperatorPicker = ({
  field,
  operator,
  onSelect,
  view,
}: {
  field: FilterFieldConfig;
  operator: FilterOperator;
  onSelect: (op: FilterOperator) => void;
  view: FilterPartView;
}) => {
  const [open, setOpen] = useState(false);
  const current = operatorLabel(operator, view.labels);
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        aria-label={view.labels.operatorTrigger(field.label, current)}
        disabled={view.disabled}
        className="inline-flex cursor-pointer items-center border-0 border-r border-solid border-border/75 bg-muted/35 px-2 font-sans text-inherit text-muted-foreground transition-colors hover:bg-accent hover:text-foreground outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset disabled:cursor-not-allowed disabled:opacity-60"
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
                onClick={() => {
                  onSelect(op);
                  setOpen(false);
                }}
                className={FILTER_OPTION_BTN_CLASS}
              >
                <span>{operatorLabel(op, view.labels)}</span>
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
          {opt.value === value && <Check aria-hidden="true" className="size-3.5 text-info" />}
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
        className="box-border h-8 w-44 rounded-lg border border-solid border-input bg-background px-2.5 font-sans text-xs text-foreground outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring"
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
        className="inline-flex max-w-40 cursor-pointer items-center gap-1 border-0 border-r border-solid border-border/75 bg-transparent px-2.5 font-sans text-inherit font-medium text-foreground transition-colors hover:bg-accent outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset disabled:cursor-not-allowed disabled:opacity-60"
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

const FilterPill = ({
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
      className="inline-flex cursor-pointer items-center justify-center border-0 bg-transparent px-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset disabled:cursor-not-allowed disabled:opacity-60"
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

const AddFilterMenu = ({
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
          "box-border inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-dashed border-border bg-card font-sans font-medium text-foreground transition-colors duration-(--ui-duration-fast) hover:border-signal/55 hover:bg-signal/[0.06] outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60",
          size === "sm" ? "h-7 px-2.5 text-[11px]" : "h-8 px-3 text-xs",
        )}
      >
        <Plus aria-hidden="true" className="size-3.5 text-info" />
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
const useFilterRules = (
  rules: FilterRule[] | undefined,
  defaultRules: FilterRule[],
  onRulesChange?: (rules: FilterRule[]) => void,
) => {
  const seqRef = useRef(1);
  const [innerRules, setInnerRules] = useState<FilterRule[]>(defaultRules);
  const activeRules = rules !== undefined ? rules : innerRules;

  const commit = (next: FilterRule[]) => {
    if (rules === undefined) setInnerRules(next);
    onRulesChange?.(next);
  };

  return {
    activeRules,
    add: (field: FilterFieldConfig) => {
      seqRef.current += 1;
      commit([...activeRules, createRuleForField(field, seqRef.current)]);
    },
    update: (id: string, patch: Partial<FilterRule>) =>
      commit(activeRules.map((rule) => (rule.id === id ? { ...rule, ...patch } : rule))),
    remove: (id: string) => commit(activeRules.filter((rule) => rule.id !== id)),
    clear: () => commit([]),
  };
};

const ClearFiltersButton = ({
  disabled,
  label,
  onClear,
}: {
  disabled: boolean;
  label: string;
  onClear: () => void;
}) => (
  <button
    type="button"
    data-slot="filters-clear"
    disabled={disabled}
    onClick={onClear}
    className="cursor-pointer rounded-full border-0 bg-transparent px-2.5 py-1 font-sans text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60"
  >
    {label}
  </button>
);

export const Filters = ({
  fields,
  rules,
  defaultRules = [],
  onRulesChange,
  size = "default",
  disabled = false,
  labels,
  className,
  ...props
}: FiltersProps) => {
  const state = useFilterRules(rules, defaultRules, onRulesChange);
  const view = useMemo<FilterPartView>(
    () => ({ labels: { ...DEFAULT_FILTERS_LABELS, ...labels }, disabled }),
    [labels, disabled],
  );
  const fieldByKey = useMemo(() => new Map(fields.map((field) => [field.key, field])), [fields]);

  return (
    <div
      data-slot="filters"
      data-size={size}
      data-disabled={disabled || undefined}
      className={cn("flex flex-wrap items-center gap-2 font-sans", className)}
      {...props}
    >
      {state.activeRules.map((rule) => {
        const field = fieldByKey.get(rule.field);
        if (!field) return null;
        return (
          <FilterPill
            key={rule.id}
            rule={rule}
            field={field}
            size={size}
            view={view}
            onUpdate={(patch) => state.update(rule.id, patch)}
            onRemove={() => state.remove(rule.id)}
          />
        );
      })}
      <AddFilterMenu fields={fields} size={size} view={view} onAdd={state.add} />
      {state.activeRules.length > 0 && (
        <ClearFiltersButton disabled={disabled} label={view.labels.clear} onClear={state.clear} />
      )}
    </div>
  );
};
