import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type { BudgetModel, BudgetRun, TokenBudgetLabels } from "./token-budget.types.js";

export const DEFAULT_MODEL_PALETTE = [
  "var(--ui-kept)",
  "var(--ui-trail)",
  "var(--ui-context-file)",
  "var(--ui-context-tools)",
  "var(--ui-context-tool)",
] as const;

export const DEFAULT_TOKEN_BUDGET_LABELS: TokenBudgetLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无运行消耗记录",
  defaultTitle: "Token 预算",
  action: "查看",
  avgUnit: "均值 / 次",
  limitTag: "上限",
  overCount: (count) => `${count} 次超限`,
  withinBudget: "全部在预算内",
  unknownModel: "未知模型",
  runFallback: (index) => `运行 #${index + 1}`,
  overBy: (diff) => `（超出 ${diff}）`,
  barAriaLabel: (name, model, value, over) =>
    `${name}，${model}，${value}${over ? "，超出预算上限" : ""}`,
  moreModels: (count) => `+${count} 更多`,
};

export function defaultFormatTokens(n: number): string {
  const safe = Math.max(0, Number.isFinite(n) ? n : 0);
  if (safe >= 1_000_000) return `${(safe / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (safe >= 1_000) return `${Math.round(safe / 1_000)}k`;
  return String(Math.round(safe));
}

export function buildModelColorMap(
  models: readonly BudgetModel[],
  palette: readonly string[] = DEFAULT_MODEL_PALETTE,
): Map<string, string> {
  const colors = palette.length > 0 ? palette : DEFAULT_MODEL_PALETTE;
  const map = new Map<string, string>();
  models.forEach((m, idx) => {
    map.set(m.id, m.color ?? colors[idx % colors.length] ?? "var(--ui-muted-foreground)");
  });
  return map;
}

export function computeChartScale(runs: readonly BudgetRun[], limit: number): number {
  // oxlint-disable-next-line unicorn/no-array-sort -- tsconfig 编译目标为 ES2022，不含 toSorted 类型声明
  const sorted = runs.map((r) => Math.max(0, r.tokens)).sort((a, b) => a - b);
  const p90 = sorted[Math.floor(sorted.length * 0.9)] ?? 0;
  return Math.max(limit * 1.25, p90 * 1.15, 1);
}

export function computeAvg(runs: readonly BudgetRun[]): number {
  if (runs.length === 0) return 0;
  return runs.reduce((acc, item) => acc + Math.max(0, item.tokens), 0) / runs.length;
}
