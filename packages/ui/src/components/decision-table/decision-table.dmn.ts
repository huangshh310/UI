/**
 * DecisionTable 的规则求值与请求值格式化。
 */
import {
  evaluateMatcher,
  parseCondition,
  prettifyCondition,
  stringChips,
  type Truth,
} from "./decision-table.conditions.js";
import type {
  DecisionInput,
  DecisionRequest,
  DecisionRule,
  DecisionValue,
} from "./decision-table.types.js";

export interface ConditionCell {
  input: DecisionInput;
  label: string;
  any: boolean;
  chips: string[] | null;
  display: string;
  formatted: string;
  result: Truth;
  value: DecisionValue;
}

export interface RuleEvaluation {
  rule: DecisionRule;
  cells: ConditionCell[];
  firstFail: number;
  matched: boolean;
}

/** 把请求值格式化为请求芯片与明细卡片中的文本。 */
export function formatRequestValue(
  input: DecisionInput,
  value: DecisionValue,
  formatValue?: (value: DecisionValue, input: DecisionInput) => string,
): string {
  if (value === null || value === undefined) return "–";
  const formatter =
    input.format ?? (formatValue ? (v: DecisionValue) => formatValue(v, input) : undefined);
  if (formatter) {
    try {
      const formatted = formatter(value);
      if (formatted !== null && formatted !== undefined) return String(formatted);
    } catch {
      // 格式化函数出错时退回原始文本，避免阻断整张表。
    }
  }
  return String(value);
}

/** 对单条规则的全部输入列求值；缺失的条件视为通配，缺失的请求值得到 unknown。 */
export function evaluateRule(
  inputs: readonly DecisionInput[],
  rule: DecisionRule,
  request: DecisionRequest,
  formatValue?: (value: DecisionValue, input: DecisionInput) => string,
): RuleEvaluation {
  const cells = inputs.map((input): ConditionCell => {
    const hasCondition = Object.hasOwn(rule.when, input.id);
    const raw = hasCondition ? rule.when[input.id] : undefined;
    const parsed = parseCondition(raw);
    const hasValue = Object.hasOwn(request.values, input.id);
    const value = hasValue ? request.values[input.id] : undefined;
    const result = evaluateMatcher(parsed, value);
    const any = parsed.type === "any";
    const chips = any ? null : stringChips(parsed);
    const display = any ? "–" : (chips?.join(", ") ?? prettifyCondition(String(raw ?? "")));
    return {
      input,
      label: input.label,
      any,
      chips,
      display,
      formatted: formatRequestValue(input, value, formatValue),
      result,
      value,
    };
  });
  const firstFail = cells.findIndex((cell) => cell.result !== "true");
  return { rule, cells, firstFail, matched: firstFail === -1 };
}

export function evaluateRules(
  inputs: readonly DecisionInput[],
  rules: readonly DecisionRule[],
  request: DecisionRequest | undefined,
  formatValue?: (value: DecisionValue, input: DecisionInput) => string,
): RuleEvaluation[] {
  const safeRequest: DecisionRequest = request ?? { id: "", name: "", values: {} };
  return rules.map((rule) => evaluateRule(inputs, rule, safeRequest, formatValue));
}
