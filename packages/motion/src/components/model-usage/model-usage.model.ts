import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  ModelUsageLabels,
  UsageCompany,
  UsageMetric,
  UsageModel,
  UsageValues,
} from "./model-usage.types.js";

export interface EvaluatedModelSegment {
  model: UsageModel;
  value: number;
  sharePct: number;
  shadeColor: string;
}

export interface EvaluatedCompanyBar {
  company: UsageCompany;
  color: string;
  total: number;
  segments: EvaluatedModelSegment[];
}

export interface EvaluatedTaskShare {
  kind: string;
  value: number;
  pct: number;
}

export const DEFAULT_USAGE_PALETTE = [
  "var(--ui-destructive)",
  "var(--ui-context-tools)",
  "var(--ui-context-summary)",
  "var(--ui-trail)",
] as const;

export const DEFAULT_MODEL_USAGE_LABELS: ModelUsageLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无模型用量记录",
  defaultTitle: "本周",
  metricGroup: "统计维度",
  metricTokens: "Token",
  metricCost: "费用",
  metricRequests: "请求",
  total: "合计",
  taskDistribution: "任务分布",
};

export interface ModelUsageView {
  labels: ModelUsageLabels;
  format: (value: number, metric: UsageMetric) => string;
  reducedMotion: boolean;
}

export const METRIC_LABELS: Record<UsageMetric, string> = {
  tokens: DEFAULT_MODEL_USAGE_LABELS.metricTokens,
  cost: DEFAULT_MODEL_USAGE_LABELS.metricCost,
  requests: DEFAULT_MODEL_USAGE_LABELS.metricRequests,
};

export function metricLabel(metric: UsageMetric, labels: ModelUsageLabels): string {
  if (metric === "cost") return labels.metricCost;
  if (metric === "requests") return labels.metricRequests;
  return labels.metricTokens;
}

const SHADE_STEPS = [100, 62, 34, 20];

export function formatUsageMetric(value: number, metric: UsageMetric): string {
  const safe = Math.max(0, value);
  if (metric === "cost") {
    if (safe >= 100) return `$${Math.round(safe)}`;
    if (safe >= 10) return `$${safe.toFixed(safe % 1 === 0 ? 0 : 2)}`;
    return `$${safe.toFixed(safe === 0 ? 0 : 1)}`;
  }
  if (safe >= 1_000_000) return `${(safe / 1_000_000).toFixed(safe >= 10_000_000 ? 1 : 2)}M`;
  if (safe >= 10_000) return `${Math.round(safe / 1000)}k`;
  if (safe >= 1000) return `${(safe / 1000).toFixed(1)}k`;
  return String(Math.round(safe));
}

export function computeNiceCeiling(maxVal: number): number {
  const safe = Math.max(1, maxVal);
  const exp = Math.floor(Math.log10(safe));
  const base = 10 ** exp;
  const norm = safe / base;
  const steps = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
  const picked = steps.find((s) => s >= norm) ?? 10;
  return picked * base;
}

export function buildCompanyBars(
  companies: readonly UsageCompany[],
  metric: UsageMetric,
  palette: readonly string[] = DEFAULT_USAGE_PALETTE,
): { bars: EvaluatedCompanyBar[]; grandTotal: number; ceiling: number } {
  const bars: EvaluatedCompanyBar[] = companies.map((company, companyIdx) => {
    const color = company.color ?? palette[companyIdx % palette.length] ?? "var(--ui-trail)";
    const raw = company.models.map((model) => ({
      model,
      value: Math.max(0, model.usage[metric] ?? 0),
    }));
    const sorted = Array.prototype.sort.call(
      [...raw],
      (a: { value: number }, b: { value: number }) => b.value - a.value,
    ) as typeof raw;
    const total = sorted.reduce((acc, item) => acc + item.value, 0);
    const segments: EvaluatedModelSegment[] = sorted.map((item, idx) => {
      const mixPct = SHADE_STEPS[idx] ?? 18;
      const shadeColor =
        mixPct >= 100 ? color : `color-mix(in srgb, ${color} ${mixPct}%, var(--ui-card))`;
      return {
        model: item.model,
        value: item.value,
        sharePct: total > 0 ? Math.round((item.value / total) * 100) : 0,
        shadeColor,
      };
    });
    return { company, color, total, segments };
  });

  const grandTotal = bars.reduce((acc, b) => acc + b.total, 0);
  const maxCompany = bars.reduce((acc, b) => Math.max(acc, b.total), 0);
  return { bars, grandTotal, ceiling: computeNiceCeiling(maxCompany) };
}

export function computeDeltaPercent(
  total: number,
  previous: UsageValues | undefined,
  metric: UsageMetric,
): number | null {
  const prev = previous?.[metric];
  if (prev === undefined || prev <= 0) return null;
  return Math.round(((total - prev) / prev) * 100);
}

function accumulateCompanyTasks(
  totals: Map<string, number>,
  company: UsageCompany,
  metric: UsageMetric,
) {
  for (const model of company.models) {
    if (!model.tasks) continue;
    for (const [kind, vals] of Object.entries(model.tasks)) {
      totals.set(kind, (totals.get(kind) ?? 0) + Math.max(0, vals[metric] ?? 0));
    }
  }
}

export function aggregateTaskShares(
  companies: readonly UsageCompany[],
  metric: UsageMetric,
  activeCompanyId: string | null,
  knownKinds: readonly string[],
): EvaluatedTaskShare[] {
  const scope = activeCompanyId ? companies.filter((c) => c.id === activeCompanyId) : companies;
  const totals = new Map<string, number>();
  for (const kind of knownKinds) totals.set(kind, 0);
  for (const company of scope) accumulateCompanyTasks(totals, company, metric);

  const sum = Array.from(totals.values()).reduce((a, b) => a + b, 0);
  if (sum <= 0 && knownKinds.length === 0) return [];
  return Array.from(totals.entries()).map(([kind, value]) => ({
    kind,
    value,
    pct: sum > 0 ? Math.round((value / sum) * 100) : 0,
  }));
}
