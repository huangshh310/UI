/**
 * Filters 运算符文案查找、默认规则构建与纯函数数据过滤辅助。
 */
import type {
  FilterFieldConfig,
  FilterOperator,
  FilterRule,
  FiltersLabels,
} from "./filters.types.js";

const OPERATOR_LABEL_KEYS = {
  is: "operatorIs",
  is_not: "operatorIsNot",
  contains: "operatorContains",
  gt: "operatorGt",
  lt: "operatorLt",
} as const satisfies Record<FilterOperator, keyof FiltersLabels>;

/** 按 labels 取运算符的展示文案 */
export const operatorLabel = (operator: FilterOperator, labels: FiltersLabels): string =>
  labels[OPERATOR_LABEL_KEYS[operator]];

export const getDefaultOperators = (field: FilterFieldConfig): FilterOperator[] => {
  if (field.operators && field.operators.length > 0) return field.operators;
  if (field.type === "select") return ["is", "is_not"];
  if (field.type === "number") return ["gt", "lt", "is"];
  return ["contains", "is", "is_not"];
};

export const createRuleForField = (field: FilterFieldConfig, seq: number): FilterRule => ({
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
export const applyFilterRules = <T>(
  items: readonly T[],
  rules: readonly FilterRule[],
  getFieldValue: (item: T, fieldKey: string) => string | number | undefined,
): T[] => {
  if (rules.length === 0) return [...items];
  return items.filter((item) =>
    rules.every((rule) => matchesRule(getFieldValue(item, rule.field), rule)),
  );
};
