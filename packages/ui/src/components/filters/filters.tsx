"use client";

/**
 * Filters：结构化多条件筛选胶囊条，支持字段追加、运算符切换、弹层值编辑与一键清空。
 */
import { cn } from "@matt-ui/utils";
import { useMemo, useRef, useState } from "react";
import { createRuleForField } from "./filters-logic.js";
import { AddFilterMenu, FilterPill, type FilterPartView } from "./filters-parts.js";
import type { FilterFieldConfig, FilterRule, FiltersProps } from "./filters.types.js";
import { DEFAULT_FILTERS_LABELS } from "./filters.variants.js";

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
    className="cursor-pointer rounded-full border-0 bg-transparent px-2.5 py-1 font-sans text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60"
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
