import type {
  ReasonKindConfig,
  ReasonModel,
  ReasonSource,
  ReasonStep,
  ReasonModelEffort,
  ReasoningSummaryLabels,
  ReasoningValueKind,
} from "./reasoning-summary.types.js";

export const BUILTIN_KINDS: Record<string, { label: string; color: string }> = {
  search: { label: "检索", color: "#f04438" },
  analyze: { label: "分析", color: "#e8b000" },
  code: { label: "编码", color: "#5fc88a" },
  test: { label: "验证", color: "#0190fe" },
};

export interface AggregatedKind {
  key: string;
  label: string;
  color: string;
  ms: number;
  stepIds: string[];
  modelIds: string[];
}

export interface AggregatedModel {
  model: ReasonModel;
  ms: number;
  stepCount: number;
  totalTokens: number;
  cachedPct: number | null;
  dominantColor: string;
  kindSlices: Array<{ key: string; color: string; ms: number }>;
  kindKeys: string[];
}

export function safeMs(value: number | undefined): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) return 0;
  return value;
}

export function formatDurationMs(ms: number, compact = false): string {
  const safe = safeMs(ms);
  if (safe >= 3_600_000) {
    const h = Math.floor(safe / 3_600_000);
    const m = Math.floor((safe % 3_600_000) / 60_000);
    return `${h}h ${String(m).padStart(2, "0")}m`;
  }
  if (safe >= 60_000) {
    const m = Math.floor(safe / 60_000);
    const s = Math.round((safe % 60_000) / 1000);
    return `${m}m ${String(s).padStart(2, "0")}s`;
  }
  const secs = safe / 1000;
  if (compact && secs >= 10) return `${Math.round(secs)}s`;
  return `${secs.toFixed(1)}s`;
}

export function formatCompactTokens(count: number): string {
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`;
  if (count >= 1_000) return `${(count / 1_000).toFixed(1)}k`;
  return String(Math.round(count));
}

export function formatUsd(amount: number): string {
  return `$${Math.max(0, amount).toFixed(2)}`;
}

export function isSafeHttpUrl(href: string | undefined): boolean {
  if (!href) return false;
  try {
    const parsed = new URL(href, "https://example.invalid");
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function effortLevelBars(effort?: ReasonModelEffort): number {
  if (effort === "max") return 4;
  if (effort === "high") return 3;
  if (effort === "medium") return 2;
  return 1;
}

export function resolveKindMeta(
  kindKey: string,
  custom?: Record<string, ReasonKindConfig>,
): ReasonKindConfig {
  if (custom && Object.hasOwn(custom, kindKey)) return custom[kindKey]!;
  if (Object.hasOwn(BUILTIN_KINDS, kindKey)) return BUILTIN_KINDS[kindKey]!;
  return { label: kindKey, color: "#8a8a93" };
}

export function computeStepMs(step: ReasonStep, liveElapsedMs: number): number {
  if (step.running && step.ms === undefined) return Math.max(400, liveElapsedMs);
  return safeMs(step.ms);
}

export function aggregateKinds(
  steps: readonly ReasonStep[],
  liveElapsedMs: number,
  customKinds?: Record<string, ReasonKindConfig>,
): AggregatedKind[] {
  const order: string[] = [];
  const map = new Map<string, AggregatedKind>();
  for (const step of steps) {
    const ms = computeStepMs(step, liveElapsedMs);
    let entry = map.get(step.kind);
    if (!entry) {
      const meta = resolveKindMeta(step.kind, customKinds);
      entry = {
        key: step.kind,
        label: meta.label,
        color: meta.color,
        ms: 0,
        stepIds: [],
        modelIds: [],
      };
      map.set(step.kind, entry);
      order.push(step.kind);
    }
    entry.ms += ms;
    entry.stepIds.push(step.id);
    if (step.model && !entry.modelIds.includes(step.model)) entry.modelIds.push(step.model);
  }
  return order.map((k) => map.get(k)!);
}

function buildModelKindSlices(
  owned: readonly ReasonStep[],
  liveElapsedMs: number,
  customKinds?: Record<string, ReasonKindConfig>,
) {
  const sliceMap = new Map<string, number>();
  const kindOrder: string[] = [];
  let ms = 0;
  for (const s of owned) {
    const dur = computeStepMs(s, liveElapsedMs);
    ms += dur;
    if (!sliceMap.has(s.kind)) kindOrder.push(s.kind);
    sliceMap.set(s.kind, (sliceMap.get(s.kind) ?? 0) + dur);
  }
  let domKind = kindOrder[0] ?? "test";
  let domMs = -1;
  const kindSlices = kindOrder.map((k) => {
    const dur = sliceMap.get(k) ?? 0;
    if (dur > domMs) {
      domMs = dur;
      domKind = k;
    }
    return { key: k, color: resolveKindMeta(k, customKinds).color, ms: dur };
  });
  return { ms, kindOrder, kindSlices, dominantColor: resolveKindMeta(domKind, customKinds).color };
}

function aggregateSingleModel(
  model: ReasonModel,
  steps: readonly ReasonStep[],
  liveElapsedMs: number,
  customKinds?: Record<string, ReasonKindConfig>,
): AggregatedModel {
  const owned = steps.filter((s) => s.model === model.id);
  const timing = buildModelKindSlices(owned, liveElapsedMs, customKinds);
  const inp = model.tokens?.input ?? 0;
  const totalTokens = inp + (model.tokens?.output ?? 0);
  const cached = model.tokens?.cached ?? 0;
  const cachedPct = cached > 0 && inp > 0 ? Math.min(100, Math.round((cached / inp) * 100)) : null;

  return {
    model,
    ms: timing.ms,
    stepCount: owned.length,
    totalTokens,
    cachedPct,
    dominantColor: timing.dominantColor,
    kindSlices: timing.kindSlices,
    kindKeys: timing.kindOrder,
  };
}

export function aggregateModels(
  models: readonly ReasonModel[] | undefined,
  steps: readonly ReasonStep[],
  liveElapsedMs: number,
  customKinds?: Record<string, ReasonKindConfig>,
): AggregatedModel[] {
  return (models ?? []).map((model) =>
    aggregateSingleModel(model, steps, liveElapsedMs, customKinds),
  );
}

export interface SummaryMarkdownText {
  labels: Pick<
    ReasoningSummaryLabels,
    "markdownTitle" | "markdownModels" | "markdownSteps" | "markdownSources" | "defaultRole"
  >;
  format: (value: number, kind: ReasoningValueKind, compact?: boolean) => string;
}

export function buildSummaryMarkdown(
  args: {
    totalMs: number;
    steps: readonly ReasonStep[];
    models: readonly AggregatedModel[];
    sources: readonly ReasonSource[];
    customKinds?: Record<string, ReasonKindConfig>;
    liveElapsedMs: number;
  },
  { labels, format }: SummaryMarkdownText,
): string {
  const { totalMs, steps, models, sources, customKinds, liveElapsedMs } = args;
  const lines = [`## ${labels.markdownTitle(format(totalMs, "duration", true), steps.length)}`];
  if (models.length > 0) {
    lines.push("", `### ${labels.markdownModels}`);
    for (const m of models) {
      const cost = m.model.cost !== undefined ? ` · ${format(m.model.cost, "cost")}` : "";
      const role = m.model.role ?? labels.defaultRole;
      lines.push(`- ${m.model.name}（${role}）：${format(m.ms, "duration")}${cost}`);
    }
  }
  lines.push("", `### ${labels.markdownSteps}`);
  for (const s of steps) {
    const meta = resolveKindMeta(s.kind, customKinds);
    const ms = format(computeStepMs(s, liveElapsedMs), "duration");
    lines.push(`- [${meta.label}] ${s.label ?? meta.label} (${ms})`);
  }
  if (sources.length > 0) {
    lines.push("", `### ${labels.markdownSources}`);
    for (const src of sources) lines.push(`- ${src.name}${src.detail ? `（${src.detail}）` : ""}`);
  }
  return lines.join("\n");
}
