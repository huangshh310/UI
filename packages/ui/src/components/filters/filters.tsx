"use client";

/**
 * Filters：结构化多条件筛选胶囊条，支持字段追加、运算符切换、弹层值编辑与一键清空。
 */
import { cn } from "@matt-ui/utils";
import { useRef, useState } from "react";
import { createRuleForField } from "./filters-logic.js";
import { AddFilterMenu, FilterPill } from "./filters-parts.js";
import type { FilterFieldConfig, FilterRule, FiltersProps } from "./filters.types.js";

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

export const Filters = ({
  fields,
  rules,
  defaultRules = [],
  onRulesChange,
  size = "default",
  addLabel = "添加筛选",
  clearLabel = "清空筛选",
  className,
  ...props
}: FiltersProps) => {
  const state = useFilterRules(rules, defaultRules, onRulesChange);

  return (
    <div
      data-slot="filters"
      data-size={size}
      className={cn("flex flex-wrap items-center gap-2 font-sans", className)}
      {...props}
    >
      {state.activeRules.map((rule) => {
        const field = fields.find((item) => item.key === rule.field);
        if (!field) return null;
        return (
          <FilterPill
            key={rule.id}
            rule={rule}
            field={field}
            size={size}
            onUpdate={(patch) => state.update(rule.id, patch)}
            onRemove={() => state.remove(rule.id)}
          />
        );
      })}
      <AddFilterMenu fields={fields} label={addLabel} size={size} onAdd={state.add} />
      {state.activeRules.length > 0 && (
        <button
          type="button"
          onClick={state.clear}
          className="cursor-pointer rounded-full border-0 bg-transparent px-2.5 py-1 font-sans text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {clearLabel}
        </button>
      )}
    </div>
  );
};
