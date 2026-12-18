// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import {
  BarChart3,
  Check,
  Code2,
  Copy,
  ExternalLink,
  FlaskConical,
  ListTree,
  Search,
} from "lucide-react";
import {
  type CSSProperties,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

export const reasoningSummaryStyles = `
[data-slot="reasoning-summary"] {
  --rs-card: var(--ui-card, #ffffff); --rs-strong: #000000; --rs-ink: rgba(0,0,0,0.88);
  --rs-text: rgba(0,0,0,0.61); --rs-muted: rgba(0,0,0,0.45); --rs-line: rgba(0,0,0,0.06);
  --rs-track: rgba(0,0,0,0.045); --rs-subtle: rgba(0,0,0,0.035); --rs-tag: rgba(0,0,0,0.05);
  --rs-blue: rgba(0,96,226,0.78); --rs-focus: rgba(0,96,226,0.7);
  --rs-shadow: 0 0 0 0.5px rgba(0,0,0,0.06), 0 1px 1px -1px rgba(0,0,0,0.1), 0 1px 2px 0 rgba(0,0,0,0.05);
  --rs-ease: cubic-bezier(0.32, 0.72, 0.24, 1);
  width: 100%; min-width: 0; border-radius: 12px; background: var(--rs-card);
  box-shadow: var(--rs-shadow); container: matt-rs / inline-size;
  font-size: 13px; line-height: 20px; color: var(--rs-text); font-variant-numeric: tabular-nums; text-align: left;
}
[data-slot="reasoning-summary"][data-surface="classic"] {
  --rs-strong: #171717; --rs-ink: #171717; --rs-text: #6b6b6b; --rs-muted: #8a8a8a;
  --rs-line: #ececec; --rs-track: #f0f0f0; --rs-tag: #f5f5f5;
  --rs-shadow: 0 0 0 1px #ececec, 0 1px 2px rgba(0,0,0,0.04);
  --rs-ease: cubic-bezier(0.22, 1, 0.36, 1);
  border-radius: 16px; font-size: 13.5px; letter-spacing: -0.006em;
}
.dark [data-slot="reasoning-summary"], [data-theme="dark"] [data-slot="reasoning-summary"] {
  --rs-card: #1c1c1e; --rs-strong: #ffffff; --rs-ink: rgba(255,255,255,0.9);
  --rs-text: rgba(255,255,255,0.62); --rs-muted: rgba(255,255,255,0.46);
  --rs-line: rgba(255,255,255,0.08); --rs-track: rgba(255,255,255,0.07);
  --rs-subtle: rgba(255,255,255,0.05); --rs-tag: rgba(255,255,255,0.08);
  --rs-blue: rgba(77,141,255,0.85); --rs-focus: rgba(77,141,255,0.82);
  --rs-shadow: 0 0 0 0.5px rgba(255,255,255,0.08), 0 1px 2px rgba(0,0,0,0.4);
}
[data-slot="reasoning-summary"][data-surface="classic"]:is(.dark *, [data-theme="dark"] *) {
  --rs-card: #232326; --rs-strong: #ededed; --rs-ink: #ededed; --rs-text: #a1a1a6;
  --rs-muted: #7c7c82; --rs-line: #2a2a2e; --rs-track: #2a2a2e; --rs-tag: #2a2a2e;
  --rs-shadow: 0 0 0 1px #2a2a2e, 0 1px 2px rgba(0,0,0,0.3);
}
[data-slot="reasoning-summary"] button:focus-visible, [data-slot="reasoning-summary"] a:focus-visible { outline: 2px solid var(--rs-focus); outline-offset: 1px; }
[data-slot="reasoning-summary-block"] { display: grid; gap: 12px; padding: 14px 16px; }
[data-slot="reasoning-summary-block"] + [data-slot="reasoning-summary-block"] { border-top: 0.5px solid var(--rs-line); }
[data-slot="reasoning-summary"][data-surface="classic"] [data-slot="reasoning-summary-block"] { padding: 16px 18px; }
[data-slot="reasoning-summary"][data-surface="classic"] [data-slot="reasoning-summary-block"] + [data-slot="reasoning-summary-block"] { border-top-width: 1px; }
[data-slot="reasoning-summary-mark"] { display: grid; flex: none; grid-template-columns: repeat(3, 3px); grid-auto-rows: 3px; gap: 1.5px; place-content: center; width: 16px; height: 16px; }
[data-slot="reasoning-summary-mark"] > i { border-radius: 0.75px; background: var(--rs-blue); opacity: 0; }
[data-slot="reasoning-summary-mark"] > i[data-on="true"] { opacity: 1; }
[data-slot="reasoning-summary-bar"] { display: flex; align-items: stretch; gap: 2px; height: 7px; width: 100%; }
[data-slot="reasoning-summary"][data-surface="classic"] [data-slot="reasoning-summary-bar"] { height: 8px; gap: 3px; }
[data-slot="reasoning-summary-seg"] { position: relative; min-width: 4px; border-radius: 2px; background: var(--rs-k); overflow: hidden; transition: opacity 180ms ease; }
[data-slot="reasoning-summary"][data-surface="classic"] [data-slot="reasoning-summary-seg"] { border-radius: 999px; }
[data-slot="reasoning-summary-seg"][data-dim="true"] { opacity: 0.25; }
[data-slot="reasoning-summary-rest"] { border-radius: 2px; background: var(--rs-track); min-width: 6px; }
[data-slot="reasoning-summary"][data-surface="classic"] [data-slot="reasoning-summary-rest"] { border-radius: 999px; }
[data-slot="reasoning-summary-kinds"] { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px 12px; margin: 0; border: 0; padding: 0; }
[data-slot="reasoning-summary-kind"] { display: flex; align-items: center; gap: 8px; min-width: 0; height: 28px; padding: 0 6px; margin: 0 -6px; border: 0; border-radius: 6px; background: transparent; color: inherit; cursor: pointer; text-align: left; transition: opacity 160ms ease, background-color 140ms ease; }
[data-slot="reasoning-summary"][data-surface="classic"] [data-slot="reasoning-summary-kind"] { border-radius: 10px; }
[data-slot="reasoning-summary-kind"]:hover, [data-slot="reasoning-summary-kind"][aria-pressed="true"] { background: var(--rs-subtle); }
[data-slot="reasoning-summary-kind"][data-dim="true"] { opacity: 0.45; }
[data-slot="reasoning-summary-kind-icon"] { display: grid; place-items: center; flex: none; width: 20px; height: 20px; border-radius: 5px; background: color-mix(in srgb, var(--rs-k) 12%, transparent); color: var(--rs-k); }
[data-slot="reasoning-summary"][data-surface="classic"] [data-slot="reasoning-summary-kind-icon"] { border-radius: 999px; }
[data-slot="reasoning-summary-models"] { display: grid; gap: 2px; }
[data-slot="reasoning-summary-model"] { display: flex; align-items: center; gap: 8px; width: calc(100% + 12px); margin: 0 -6px; min-width: 0; height: 32px; padding: 0 6px; border: 0; border-radius: 6px; background: transparent; color: inherit; cursor: pointer; text-align: left; transition: opacity 160ms ease, background-color 140ms ease; }
[data-slot="reasoning-summary"][data-surface="classic"] [data-slot="reasoning-summary-model"] { border-radius: 10px; }
[data-slot="reasoning-summary-model"]:hover, [data-slot="reasoning-summary-model"][aria-expanded="true"] { background: var(--rs-subtle); }
[data-slot="reasoning-summary-model"][data-dim="true"] { opacity: 0.4; }
[data-slot="reasoning-summary-badge-icon"] { display: grid; place-items: center; flex: none; width: 22px; height: 22px; border-radius: 6px; background: var(--rs-tag); box-shadow: inset 0 0 0 0.5px var(--rs-line); font-size: 11px; font-weight: 600; color: var(--rs-ink); overflow: hidden; }
[data-slot="reasoning-summary"][data-surface="classic"] [data-slot="reasoning-summary-badge-icon"] { border-radius: 8px; }
[data-slot="reasoning-summary-effort"] { display: inline-flex; flex: none; align-items: flex-end; gap: 1.5px; height: 10px; }
[data-slot="reasoning-summary-effort"] > i { width: 2.5px; border-radius: 1px; background: color-mix(in srgb, var(--rs-strong) 14%, transparent); }
[data-slot="reasoning-summary-effort"] > i[data-on="true"] { background: var(--rs-k); }
[data-slot="reasoning-summary-more"] { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 320ms var(--rs-ease); }
[data-slot="reasoning-summary-more"][data-open="true"] { grid-template-rows: 1fr; }
[data-slot="reasoning-summary-more"] > div { overflow: hidden; }
[data-slot="reasoning-summary-md"] { display: grid; gap: 6px; padding: 6px 4px 10px 30px; font-size: 12px; line-height: 17px; }
[data-slot="reasoning-summary-md-bar"] { display: flex; gap: 2px; height: 4px; width: 100%; }
[data-slot="reasoning-summary-md-bar"] > i { border-radius: 2px; background: var(--rs-k); }
[data-slot="reasoning-summary"][data-surface="classic"] [data-slot="reasoning-summary-md-bar"] > i { border-radius: 999px; }
[data-slot="reasoning-summary-stack"] { display: inline-flex; align-items: center; }
[data-slot="reasoning-summary-stack"] > * + * { margin-left: -4px; }
[data-slot="reasoning-summary-foot-btn"] { display: inline-flex; align-items: center; gap: 8px; height: 30px; padding: 0 8px; margin: 0 -6px; border: 0; border-radius: 6px; background: transparent; font-size: 12.5px; color: var(--rs-text); cursor: pointer; transition: background-color 140ms ease, color 140ms ease; }
[data-slot="reasoning-summary"][data-surface="classic"] [data-slot="reasoning-summary-foot-btn"] { border-radius: 999px; }
[data-slot="reasoning-summary-foot-btn"]:hover, [data-slot="reasoning-summary-foot-btn"][aria-expanded="true"] { background: var(--rs-subtle); color: var(--rs-ink); }
[data-slot="reasoning-summary-seg-ctrl"] { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 2px; margin: 0; border: 0; padding: 2px; border-radius: 7px; background: var(--rs-subtle); box-shadow: inset 0 0 0 0.5px var(--rs-line); }
[data-slot="reasoning-summary-seg-ctrl"] > button { height: 20px; padding: 0 7px; border: 0; border-radius: 5px; background: transparent; font-size: 11px; font-weight: 500; color: var(--rs-muted); cursor: pointer; }
[data-slot="reasoning-summary-seg-ctrl"] > button[aria-pressed="true"] { background: var(--rs-card); color: var(--rs-ink); box-shadow: var(--rs-shadow); }
@container matt-rs (max-width: 340px) {
  [data-slot="reasoning-summary-role"] { display: none; }
}
@media (pointer: coarse) {
  [data-slot="reasoning-summary-kind"], [data-slot="reasoning-summary-foot-btn"] { min-height: 36px; }
  [data-slot="reasoning-summary-model"] { min-height: 40px; }
}
@media (prefers-reduced-motion: no-preference) {
  @keyframes matt-rs-pixel { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }
  @keyframes matt-rs-shine { from { background-position: 200% 0; } to { background-position: -200% 0; } }
  @keyframes matt-rs-sweep { from { transform: translateX(-48px); } to { transform: translateX(260px); } }
  @keyframes matt-rs-glow { from { opacity: 0.35; } to { opacity: 0.9; } }
  [data-slot="reasoning-summary-mark"][data-busy="true"] > i[data-on="true"] { animation: matt-rs-pixel 1.2s ease-in-out infinite; }
  [data-slot="reasoning-summary-live"] {
    background: linear-gradient(90deg, var(--rs-muted) 25%, var(--rs-strong) 50%, var(--rs-muted) 75%);
    background-size: 200% 100%; background-clip: text; -webkit-background-clip: text; color: transparent;
    animation: matt-rs-shine 2s linear infinite;
  }
  [data-slot="reasoning-summary-seg"][data-running="true"]::before {
    content: ""; position: absolute; inset: 0; width: 48px;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.65), transparent);
    animation: matt-rs-sweep 2.4s linear infinite;
  }
  [data-slot="reasoning-summary-seg"][data-running="true"]::after {
    content: ""; position: absolute; top: 0; right: 0; bottom: 0; width: 12px;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.6));
    animation: matt-rs-glow 1.6s ease-in-out infinite alternate;
  }
}
@media (prefers-reduced-motion: reduce) {
  [data-slot="reasoning-summary"] *, [data-slot="reasoning-summary"] *::before, [data-slot="reasoning-summary"] *::after { animation: none !important; transition: none !important; }
  [data-slot="reasoning-summary-live"] { background: none; color: var(--rs-ink); }
}`;
export type ReasoningSummarySurface = "clean" | "classic";
export type ReasonModelEffort = "low" | "medium" | "high" | "max";
export type ReasoningMetricMode = "time" | "tokens" | "cost";

export interface ReasonKindConfig {
  label: string;
  color: string;
  icon?: ReactNode;
}

export interface ReasonStep {
  id: string;
  kind: string;
  label?: string;
  ms?: number;
  running?: boolean;
  model?: string;
  detail?: string;
  tokens?: number;
  cost?: number;
  confidence?: number;
}

export interface ReasonModel {
  id: string;
  name: string;
  effort?: ReasonModelEffort;
  role?: string;
  provider?: string;
  icon?: ReactNode;
  tokens?: { input?: number; output?: number; cached?: number };
  cost?: number;
  note?: string;
}

export interface ReasonSource {
  id?: string;
  name: string;
  detail?: string;
  href?: string;
  icon?: ReactNode;
}

export interface ReasonAgent {
  id: string;
  color?: string;
}

export interface ReasoningSummaryProps extends Omit<ComponentPropsWithoutRef<"section">, "title"> {
  steps: readonly ReasonStep[];
  models?: readonly ReasonModel[];
  sources?: readonly ReasonSource[];
  sourceCount?: number;
  running?: boolean;
  estimate?: number;
  kinds?: Record<string, ReasonKindConfig>;
  agent?: ReasonAgent;
  defaultOpen?: boolean;
  surface?: ReasoningSummarySurface;
  showMetrics?: boolean;
  metricModes?: readonly ReasoningMetricMode[];
  defaultMetricMode?: ReasoningMetricMode;
  copyable?: boolean;
  onCopySummary?: (markdown: string) => void;
}
const TWINKLE_DELAYS = [0, 120, 240, 120, 240, 360, 240, 360, 480];

function ReasoningPixelMark({
  seed,
  color,
  busy,
}: {
  seed: string;
  color?: string;
  busy?: boolean;
}) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const bits = Array.from({ length: 9 }, (_, i) => ((h >> (i + 1)) & 1) === 1);
  bits[4] = true;
  return (
    <span
      data-slot="reasoning-summary-mark"
      data-busy={busy ? "true" : undefined}
      style={color ? ({ "--rs-blue": color } as CSSProperties) : undefined}
      aria-hidden="true"
    >
      {bits.map((on, i) => (
        <i
          key={i}
          data-on={on ? "true" : undefined}
          style={busy && on ? { animationDelay: `${TWINKLE_DELAYS[i]}ms` } : undefined}
        />
      ))}
    </span>
  );
}

function KindGlyph({ kindKey, config }: { kindKey: string; config: ReasonKindConfig }) {
  if (config.icon) return <>{config.icon}</>;
  if (kindKey === "search") return <Search className="size-[13px]" aria-hidden="true" />;
  if (kindKey === "analyze") return <BarChart3 className="size-[13px]" aria-hidden="true" />;
  if (kindKey === "code") return <Code2 className="size-[13px]" aria-hidden="true" />;
  if (kindKey === "test") return <FlaskConical className="size-[13px]" aria-hidden="true" />;
  return (
    <span
      className="inline-block size-2 rounded-[2px]"
      style={{ background: config.color }}
      aria-hidden="true"
    />
  );
}

function EffortMeter({ effort, color }: { effort?: ReasonModelEffort; color: string }) {
  const lit = effortLevelBars(effort);
  const heights = [4.5, 6, 7.5, 9];
  return (
    <span
      data-slot="reasoning-summary-effort"
      style={{ "--rs-k": color } as CSSProperties}
      aria-hidden="true"
    >
      {heights.map((h, i) => (
        <i key={i} data-on={i < lit ? "true" : undefined} style={{ height: `${h}px` }} />
      ))}
    </span>
  );
}

function BadgeGlyph({ name, icon }: { name: string; icon?: ReactNode }) {
  if (icon) return <span data-slot="reasoning-summary-badge-icon">{icon}</span>;
  const initial = name.trim().charAt(0).toUpperCase() || "?";
  return (
    <span data-slot="reasoning-summary-badge-icon" aria-hidden="true">
      {initial}
    </span>
  );
}
const BUILTIN_KINDS: Record<string, { label: string; color: string }> = {
  search: { label: "检索", color: "#f04438" },
  analyze: { label: "分析", color: "#e8b000" },
  code: { label: "编码", color: "#5fc88a" },
  test: { label: "验证", color: "#0190fe" },
};

interface AggregatedKind {
  key: string;
  label: string;
  color: string;
  ms: number;
  stepIds: string[];
  modelIds: string[];
}

interface AggregatedModel {
  model: ReasonModel;
  ms: number;
  stepCount: number;
  totalTokens: number;
  cachedPct: number | null;
  dominantColor: string;
  kindSlices: Array<{ key: string; color: string; ms: number }>;
  kindKeys: string[];
}

function safeMs(value: number | undefined): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) return 0;
  return value;
}

function formatDurationMs(ms: number, compact = false): string {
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

function formatCompactTokens(count: number): string {
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`;
  if (count >= 1_000) return `${(count / 1_000).toFixed(1)}k`;
  return String(Math.round(count));
}

function formatUsd(amount: number): string {
  return `$${Math.max(0, amount).toFixed(2)}`;
}

function isSafeHttpUrl(href: string | undefined): boolean {
  if (!href) return false;
  try {
    const parsed = new URL(href, "https://example.invalid");
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function effortLevelBars(effort?: ReasonModelEffort): number {
  if (effort === "max") return 4;
  if (effort === "high") return 3;
  if (effort === "medium") return 2;
  return 1;
}

function effortLabel(effort?: ReasonModelEffort): string {
  if (effort === "max") return "极限推理";
  if (effort === "high") return "高推理强度";
  if (effort === "medium") return "中等推理强度";
  return "低推理强度";
}

function resolveKindMeta(
  kindKey: string,
  custom?: Record<string, ReasonKindConfig>,
): ReasonKindConfig {
  if (custom && Object.hasOwn(custom, kindKey)) return custom[kindKey]!;
  if (Object.hasOwn(BUILTIN_KINDS, kindKey)) return BUILTIN_KINDS[kindKey]!;
  return { label: kindKey, color: "#8a8a93" };
}

function computeStepMs(step: ReasonStep, liveElapsedMs: number): number {
  if (step.running && step.ms === undefined) return Math.max(400, liveElapsedMs);
  return safeMs(step.ms);
}

function aggregateKinds(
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

function aggregateModels(
  models: readonly ReasonModel[] | undefined,
  steps: readonly ReasonStep[],
  liveElapsedMs: number,
  customKinds?: Record<string, ReasonKindConfig>,
): AggregatedModel[] {
  return (models ?? []).map((model) =>
    aggregateSingleModel(model, steps, liveElapsedMs, customKinds),
  );
}

function buildSummaryMarkdown(args: {
  totalMs: number;
  steps: readonly ReasonStep[];
  models: readonly AggregatedModel[];
  sources: readonly ReasonSource[];
  customKinds?: Record<string, ReasonKindConfig>;
  liveElapsedMs: number;
}): string {
  const { totalMs, steps, models, sources, customKinds, liveElapsedMs } = args;
  const lines = [`## 推理摘要（${formatDurationMs(totalMs, true)} · ${steps.length} 步）`];
  if (models.length > 0) {
    lines.push("", "### 参与模型");
    for (const m of models) {
      const cost = m.model.cost !== undefined ? ` · ${formatUsd(m.model.cost)}` : "";
      lines.push(
        `- ${m.model.name}（${m.model.role ?? "推理"}）：${formatDurationMs(m.ms)}${cost}`,
      );
    }
  }
  lines.push("", "### 推理步骤");
  for (const s of steps) {
    const meta = resolveKindMeta(s.kind, customKinds);
    lines.push(
      `- [${meta.label}] ${s.label ?? meta.label} (${formatDurationMs(computeStepMs(s, liveElapsedMs))})`,
    );
  }
  if (sources.length > 0) {
    lines.push("", "### 引用来源");
    for (const src of sources) lines.push(`- ${src.name}${src.detail ? `（${src.detail}）` : ""}`);
  }
  return lines.join("\n");
}
function formatModelMetric(item: AggregatedModel, mode: ReasoningMetricMode): string {
  if (mode === "tokens") return `${formatCompactTokens(item.totalTokens)} tok`;
  if (mode === "cost") return item.model.cost !== undefined ? formatUsd(item.model.cost) : "$0.00";
  return formatDurationMs(item.ms);
}

function buildModelFacts(item: AggregatedModel): string {
  return [
    item.model.provider,
    `${item.stepCount} 步`,
    item.totalTokens > 0 ? `${formatCompactTokens(item.totalTokens)} tokens` : null,
    item.cachedPct !== null ? `缓存 ${item.cachedPct}%` : null,
    item.model.cost !== undefined ? formatUsd(item.model.cost) : null,
  ]
    .filter(Boolean)
    .join(" · ");
}

function ModelDetailDrawer({
  item,
  panelId,
  open,
}: {
  item: AggregatedModel;
  panelId: string;
  open: boolean;
}) {
  const facts = buildModelFacts(item);
  return (
    <div id={panelId} data-slot="reasoning-summary-more" data-open={open ? "true" : undefined}>
      <div>
        <div data-slot="reasoning-summary-md">
          {item.kindSlices.length > 0 && (
            <div data-slot="reasoning-summary-md-bar" aria-hidden="true">
              {item.kindSlices.map((sl) => (
                <i
                  key={sl.key}
                  style={{ flexGrow: Math.max(1, sl.ms), "--rs-k": sl.color } as CSSProperties}
                />
              ))}
            </div>
          )}
          {facts && <div style={{ color: "var(--rs-muted)" }}>{facts}</div>}
          {item.model.note && <div style={{ color: "var(--rs-text)" }}>{item.model.note}</div>}
        </div>
      </div>
    </div>
  );
}

interface ModelRowProps {
  item: AggregatedModel;
  metricMode: ReasoningMetricMode;
  open: boolean;
  dimmed: boolean;
  panelId: string;
  onToggle: () => void;
  onHover: (active: boolean) => void;
}

function ReasoningModelRow({
  item,
  metricMode,
  open,
  dimmed,
  panelId,
  onToggle,
  onHover,
}: ModelRowProps) {
  const roleLabel = item.model.role ?? "推理";
  const timeCls = item.model.role ? "shrink-0 font-medium" : "ml-auto shrink-0 font-medium";
  return (
    <div>
      <button
        type="button"
        data-slot="reasoning-summary-model"
        data-dim={dimmed ? "true" : undefined}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={`${item.model.name}，${roleLabel}，${formatDurationMs(item.ms)}，${effortLabel(item.model.effort)}`}
        onClick={onToggle}
        onPointerEnter={() => onHover(true)}
        onPointerLeave={() => onHover(false)}
        onFocus={() => onHover(true)}
        onBlur={() => onHover(false)}
      >
        <BadgeGlyph name={item.model.name} icon={item.model.icon} />
        <span className="truncate font-medium" style={{ color: "var(--rs-strong)" }}>
          {item.model.name}
        </span>
        <EffortMeter effort={item.model.effort} color={item.dominantColor} />
        {item.model.role && (
          <span
            data-slot="reasoning-summary-role"
            className="ml-auto truncate text-[12px]"
            style={{ color: "var(--rs-muted)" }}
          >
            {item.model.role}
          </span>
        )}
        <span className={timeCls} style={{ color: "var(--rs-strong)" }}>
          {formatModelMetric(item, metricMode)}
        </span>
      </button>
      <ModelDetailDrawer item={item} panelId={panelId} open={open} />
    </div>
  );
}

function ReasoningModelsList(props: {
  models: readonly AggregatedModel[];
  metricMode: ReasoningMetricMode;
  expandedModelId: string | null;
  focusKind: string | null;
  focusModel: string | null;
  baseId: string;
  onToggleModel: (id: string) => void;
  onHoverModel: (id: string | null) => void;
}) {
  if (props.models.length === 0) return null;
  return (
    <div data-slot="reasoning-summary-block">
      <div data-slot="reasoning-summary-models">
        {props.models.map((item) => {
          const dimmed =
            (props.focusKind !== null && !item.kindKeys.includes(props.focusKind)) ||
            (props.focusModel !== null && props.focusModel !== item.model.id);
          return (
            <ReasoningModelRow
              key={item.model.id}
              item={item}
              metricMode={props.metricMode}
              open={props.expandedModelId === item.model.id}
              dimmed={dimmed}
              panelId={`${props.baseId}-m-${item.model.id}`}
              onToggle={() => props.onToggleModel(item.model.id)}
              onHover={(on) => props.onHoverModel(on ? item.model.id : null)}
            />
          );
        })}
      </div>
    </div>
  );
}
function formatStepMetric(step: ReasonStep, ms: number, mode: ReasoningMetricMode): string {
  if (mode === "tokens" && step.tokens !== undefined)
    return `${formatCompactTokens(step.tokens)} tok`;
  if (mode === "cost" && step.cost !== undefined) return formatUsd(step.cost);
  return formatDurationMs(ms);
}

interface StepRowProps {
  step: ReasonStep;
  meta: ReasonKindConfig;
  ms: number;
  model?: ReasonModel;
  metricMode: ReasoningMetricMode;
  isOpen: boolean;
  onToggle: () => void;
}

function StepTitleCell({
  title,
  hasDetail,
  isOpen,
  onToggle,
}: {
  title: string;
  hasDetail: boolean;
  isOpen: boolean;
  onToggle: () => void;
}) {
  if (!hasDetail) {
    return (
      <span className="min-w-0 flex-1 truncate" style={{ color: "var(--rs-ink)" }}>
        {title}
      </span>
    );
  }
  return (
    <button
      type="button"
      aria-expanded={isOpen}
      onClick={onToggle}
      className="min-w-0 flex-1 cursor-pointer truncate border-0 bg-transparent p-0 text-left font-normal"
      style={{ color: "var(--rs-ink)" }}
    >
      {title}
    </button>
  );
}

function StepRow({ step, meta, ms, model, metricMode, isOpen, onToggle }: StepRowProps) {
  return (
    <li className="grid gap-1">
      <div className="flex min-h-[30px] items-center gap-2">
        <span
          data-slot="reasoning-summary-kind-icon"
          style={{ "--rs-k": meta.color } as CSSProperties}
        >
          <KindGlyph kindKey={step.kind} config={meta} />
        </span>
        <StepTitleCell
          title={step.label ?? meta.label}
          hasDetail={Boolean(step.detail)}
          isOpen={isOpen}
          onToggle={onToggle}
        />
        {step.confidence !== undefined && (
          <span className="shrink-0 text-[11px]" style={{ color: "var(--rs-muted)" }}>
            {Math.round(step.confidence * 100)}%
          </span>
        )}
        {model && <BadgeGlyph name={model.name} icon={model.icon} />}
        <span className="shrink-0 font-medium" style={{ color: "var(--rs-strong)" }}>
          {formatStepMetric(step, ms, metricMode)}
        </span>
      </div>
      {step.detail && isOpen && (
        <p
          className="m-0 pb-1 pl-7 text-[11.5px] leading-[17px]"
          style={{ color: "var(--rs-muted)" }}
        >
          {step.detail}
        </p>
      )}
    </li>
  );
}

interface StepsPanelProps {
  id: string;
  open: boolean;
  steps: readonly ReasonStep[];
  models: readonly ReasonModel[];
  customKinds?: Record<string, ReasonKindConfig>;
  liveElapsedMs: number;
  lockedKind: string | null;
  metricMode: ReasoningMetricMode;
  expandedStepId: string | null;
  onToggleStep: (id: string) => void;
}

function StepsPanel({
  id,
  open,
  steps,
  models,
  customKinds,
  liveElapsedMs,
  lockedKind,
  metricMode,
  expandedStepId,
  onToggleStep,
}: StepsPanelProps) {
  const modelMap = new Map(models.map((m) => [m.id, m]));
  const visible = lockedKind ? steps.filter((s) => s.kind === lockedKind) : steps;
  return (
    <div id={id} data-slot="reasoning-summary-more" data-open={open ? "true" : undefined}>
      <div>
        <ol aria-label="推理步骤" className="m-0 grid list-none gap-1 pt-2 pl-0 text-[12px]">
          {visible.map((step) => (
            <StepRow
              key={step.id}
              step={step}
              meta={resolveKindMeta(step.kind, customKinds)}
              ms={computeStepMs(step, liveElapsedMs)}
              model={step.model ? modelMap.get(step.model) : undefined}
              metricMode={metricMode}
              isOpen={expandedStepId === step.id}
              onToggle={() => onToggleStep(step.id)}
            />
          ))}
        </ol>
      </div>
    </div>
  );
}

interface FooterTriggerRowProps {
  sources: readonly ReasonSource[];
  totalSourceCount: number;
  stepCount: number;
  sourcesId: string;
  stepsId: string;
  openPanel: "none" | "sources" | "steps";
  onTogglePanel: (panel: "sources" | "steps") => void;
}

function FooterTriggerRow({
  sources,
  totalSourceCount,
  stepCount,
  sourcesId,
  stepsId,
  openPanel,
  onTogglePanel,
}: FooterTriggerRowProps) {
  const stackSources = sources.slice(0, 4);
  return (
    <div className="flex items-center justify-between gap-2">
      {totalSourceCount > 0 ? (
        <button
          type="button"
          data-slot="reasoning-summary-foot-btn"
          aria-expanded={openPanel === "sources"}
          aria-controls={sourcesId}
          onClick={() => onTogglePanel("sources")}
        >
          {stackSources.length > 0 && (
            <span data-slot="reasoning-summary-stack" aria-hidden="true">
              {stackSources.map((src, i) => (
                <BadgeGlyph key={src.id ?? i} name={src.name} icon={src.icon} />
              ))}
            </span>
          )}
          <span>已检索 {totalSourceCount.toLocaleString("en-US")} 处来源</span>
        </button>
      ) : (
        <span className="text-[12px]" style={{ color: "var(--rs-muted)" }}>
          共 {stepCount} 个步骤
        </span>
      )}
      <button
        type="button"
        data-slot="reasoning-summary-foot-btn"
        aria-label="展开推理步骤"
        aria-expanded={openPanel === "steps"}
        aria-controls={stepsId}
        onClick={() => onTogglePanel("steps")}
      >
        <ListTree className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}

interface ReasoningFooterPanelsProps {
  baseId: string;
  sources: readonly ReasonSource[];
  totalSourceCount: number;
  steps: readonly ReasonStep[];
  models: readonly ReasonModel[];
  customKinds?: Record<string, ReasonKindConfig>;
  liveElapsedMs: number;
  lockedKind: string | null;
  metricMode: ReasoningMetricMode;
  openPanel: "none" | "sources" | "steps";
  expandedStepId: string | null;
  onTogglePanel: (panel: "sources" | "steps") => void;
  onToggleStep: (id: string) => void;
}

function ReasoningFooterPanels(props: ReasoningFooterPanelsProps) {
  const sourcesId = `${props.baseId}-sources`;
  const stepsId = `${props.baseId}-steps`;
  const extraCount = Math.max(0, props.totalSourceCount - props.sources.length);
  return (
    <div data-slot="reasoning-summary-block" style={{ gap: 0 }}>
      <FooterTriggerRow
        sources={props.sources}
        totalSourceCount={props.totalSourceCount}
        stepCount={props.steps.length}
        sourcesId={sourcesId}
        stepsId={stepsId}
        openPanel={props.openPanel}
        onTogglePanel={props.onTogglePanel}
      />
      {props.totalSourceCount > 0 && (
        <SourcesPanel
          id={sourcesId}
          open={props.openPanel === "sources"}
          sources={props.sources}
          extraCount={extraCount}
        />
      )}
      <StepsPanel
        id={stepsId}
        open={props.openPanel === "steps"}
        steps={props.steps}
        models={props.models}
        customKinds={props.customKinds}
        liveElapsedMs={props.liveElapsedMs}
        lockedKind={props.lockedKind}
        metricMode={props.metricMode}
        expandedStepId={props.expandedStepId}
        onToggleStep={props.onToggleStep}
      />
    </div>
  );
}
const MODE_LABELS: Record<ReasoningMetricMode, string> = {
  time: "耗时",
  tokens: "Tokens",
  cost: "费用",
};

function HeaderMetricsStrip({
  showMetrics,
  totalTokens,
  totalCost,
  metricModes,
  metricMode,
  onMetricModeChange,
}: {
  showMetrics: boolean;
  totalTokens: number;
  totalCost: number;
  metricModes?: readonly ReasoningMetricMode[];
  metricMode: ReasoningMetricMode;
  onMetricModeChange: (mode: ReasoningMetricMode) => void;
}) {
  const hasModes = Boolean(metricModes && metricModes.length > 1);
  if (!showMetrics && !hasModes) return null;
  return (
    <div
      className="flex flex-wrap items-center justify-between gap-2 text-[11.5px]"
      style={{ color: "var(--rs-muted)" }}
    >
      {showMetrics && (
        <span>
          {formatCompactTokens(totalTokens)} tokens
          {totalCost > 0 ? ` · ${formatUsd(totalCost)}` : ""}
        </span>
      )}
      {hasModes && metricModes && (
        <fieldset data-slot="reasoning-summary-seg-ctrl" aria-label="度量视图">
          {metricModes.map((mode) => (
            <button
              key={mode}
              type="button"
              aria-pressed={metricMode === mode}
              onClick={() => onMetricModeChange(mode)}
            >
              {MODE_LABELS[mode]}
            </button>
          ))}
        </fieldset>
      )}
    </div>
  );
}

interface HeaderBarProps {
  agent?: ReasonAgent;
  running: boolean;
  totalMs: number;
  totalTokens: number;
  totalCost: number;
  showMetrics: boolean;
  metricModes?: readonly ReasoningMetricMode[];
  metricMode: ReasoningMetricMode;
  onMetricModeChange: (mode: ReasoningMetricMode) => void;
  copyable: boolean;
  copied: boolean;
  onCopy: () => void;
}

function CopySummaryButton({ copied, onCopy }: { copied: boolean; onCopy: () => void }) {
  return (
    <button
      type="button"
      aria-label={copied ? "已复制推理摘要" : "复制推理摘要"}
      onClick={onCopy}
      className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent transition-colors hover:bg-[var(--rs-subtle)]"
      style={{ color: "var(--rs-muted)" }}
    >
      {copied ? (
        <Check className="size-3.5" style={{ color: "#1e8a4f" }} />
      ) : (
        <Copy className="size-3.5" />
      )}
    </button>
  );
}

function ReasoningSummaryHeader(props: HeaderBarProps) {
  const { agent, running, totalMs, copyable, copied } = props;
  return (
    <div className="grid gap-2">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <ReasoningPixelMark
            seed={agent?.id ?? "default-agent"}
            color={agent?.color}
            busy={running}
          />
          <span
            data-slot={running ? "reasoning-summary-live" : undefined}
            className="truncate font-medium"
            style={running ? undefined : { color: "var(--rs-text)" }}
          >
            {running ? "正在推理" : "推理耗时"}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {copyable && <CopySummaryButton copied={copied} onCopy={props.onCopy} />}
          <span className="font-semibold" style={{ color: "var(--rs-strong)" }}>
            {formatDurationMs(totalMs, !running)}
          </span>
        </div>
      </div>
      <HeaderMetricsStrip
        showMetrics={props.showMetrics}
        totalTokens={props.totalTokens}
        totalCost={props.totalCost}
        metricModes={props.metricModes}
        metricMode={props.metricMode}
        onMetricModeChange={props.onMetricModeChange}
      />
    </div>
  );
}

interface StepBarProps {
  steps: readonly ReasonStep[];
  kinds: readonly AggregatedKind[];
  totalMs: number;
  estimate?: number;
  running: boolean;
  liveElapsedMs: number;
  customKinds?: Record<string, ReasonKindConfig>;
  focusKind: string | null;
  focusModel: string | null;
}

function ReasoningStepBar({
  steps,
  kinds,
  totalMs,
  estimate,
  running,
  liveElapsedMs,
  customKinds,
  focusKind,
  focusModel,
}: StepBarProps) {
  const denom = Math.max(1, running && estimate ? Math.max(totalMs, estimate) : totalMs);
  const restMs = running && estimate ? Math.max(0, estimate - totalMs) : 0;
  const barLabel = kinds.map((k) => `${k.label} ${formatDurationMs(k.ms)}`).join("，");

  return (
    <div
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 分段耗时条由多色 Flex 块组成，使用 role="img" 汇总无障碍语义
      role="img"
      aria-label={barLabel || "推理耗时分布"}
      data-slot="reasoning-summary-bar"
    >
      {steps.map((step) => {
        const ms = computeStepMs(step, liveElapsedMs);
        const meta = resolveKindMeta(step.kind, customKinds);
        const dimmed =
          (focusKind !== null && step.kind !== focusKind) ||
          (focusModel !== null && step.model !== focusModel);
        return (
          <span
            key={step.id}
            data-slot="reasoning-summary-seg"
            data-running={step.running ? "true" : undefined}
            data-dim={dimmed ? "true" : undefined}
            title={`${step.label ?? meta.label} · ${formatDurationMs(ms)}`}
            style={{ flexGrow: Math.max(0.05, ms / denom), "--rs-k": meta.color } as CSSProperties}
          />
        );
      })}
      {restMs > 0 && (
        <span data-slot="reasoning-summary-rest" style={{ flexGrow: restMs / denom }} />
      )}
    </div>
  );
}

interface KindGridProps {
  kinds: readonly AggregatedKind[];
  customKinds?: Record<string, ReasonKindConfig>;
  lockedKind: string | null;
  focusKind: string | null;
  focusModel: string | null;
  onToggleKind: (key: string) => void;
  onHoverKind: (key: string | null) => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>, idx: number) => void;
}

function ReasoningKindGrid({
  kinds,
  customKinds,
  lockedKind,
  focusKind,
  focusModel,
  onToggleKind,
  onHoverKind,
  onKeyDown,
}: KindGridProps) {
  return (
    <fieldset data-slot="reasoning-summary-kinds" aria-label="推理阶段分布">
      {kinds.map((kind, idx) => {
        const meta = resolveKindMeta(kind.key, customKinds);
        const dimmed =
          (focusKind !== null && focusKind !== kind.key) ||
          (focusModel !== null && !kind.modelIds.includes(focusModel));
        return (
          <button
            key={kind.key}
            type="button"
            data-slot="reasoning-summary-kind"
            data-dim={dimmed ? "true" : undefined}
            aria-pressed={lockedKind === kind.key}
            title={`${kind.label} · ${formatDurationMs(kind.ms)}`}
            style={{ "--rs-k": kind.color } as CSSProperties}
            onClick={() => onToggleKind(kind.key)}
            onPointerEnter={() => onHoverKind(kind.key)}
            onPointerLeave={() => onHoverKind(null)}
            onFocus={() => onHoverKind(kind.key)}
            onBlur={() => onHoverKind(null)}
            onKeyDown={(e) => onKeyDown(e, idx)}
          >
            <span data-slot="reasoning-summary-kind-icon">
              <KindGlyph kindKey={kind.key} config={meta} />
            </span>
            <span className="min-w-0 flex-1 truncate" style={{ color: "var(--rs-ink)" }}>
              {kind.label}
            </span>
            <span className="shrink-0 font-medium" style={{ color: "var(--rs-strong)" }}>
              {formatDurationMs(kind.ms)}
            </span>
          </button>
        );
      })}
    </fieldset>
  );
}
function SourceRow({ src }: { src: ReasonSource }) {
  const safe = isSafeHttpUrl(src.href);
  return (
    <li className="flex min-h-[28px] items-center justify-between gap-2">
      <span className="inline-flex min-w-0 items-center gap-2">
        <BadgeGlyph name={src.name} icon={src.icon} />
        {safe ? (
          <a
            href={src.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 truncate font-medium no-underline hover:underline"
            style={{ color: "var(--rs-strong)" }}
          >
            <span className="truncate">{src.name}</span>
            <ExternalLink className="size-3 shrink-0 opacity-55" aria-hidden="true" />
          </a>
        ) : (
          <span className="truncate font-medium" style={{ color: "var(--rs-strong)" }}>
            {src.name}
          </span>
        )}
      </span>
      {src.detail && (
        <span className="shrink-0 truncate text-[11.5px]" style={{ color: "var(--rs-muted)" }}>
          {src.detail}
        </span>
      )}
    </li>
  );
}

function SourcesPanel({
  id,
  open,
  sources,
  extraCount,
}: {
  id: string;
  open: boolean;
  sources: readonly ReasonSource[];
  extraCount: number;
}) {
  return (
    <div id={id} data-slot="reasoning-summary-more" data-open={open ? "true" : undefined}>
      <div>
        <ul aria-label="引用来源" className="m-0 grid list-none gap-1 pt-2 pl-0 text-[12px]">
          {sources.map((src, idx) => (
            <SourceRow key={src.id ?? `${src.name}-${idx}`} src={src} />
          ))}
          {extraCount > 0 && (
            <li className="pt-1 pl-7 text-[11.5px]" style={{ color: "var(--rs-muted)" }}>
              +{extraCount} 项来源
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}
function extractSectionProps(props: ReasoningSummaryProps) {
  const {
    steps: _st,
    models: _m,
    sources: _sr,
    sourceCount: _sc,
    running: _r,
    estimate: _e,
    kinds: _k,
    agent: _a,
    defaultOpen: _do,
    surface: _sf,
    showMetrics: _sm,
    metricModes: _mm,
    defaultMetricMode: _dmm,
    copyable: _cp,
    onCopySummary: _ocs,
    className: _cn,
    ...rest
  } = props;
  return rest;
}

function useLiveStepElapsed(active: boolean): number {
  const [elapsed, setElapsed] = useState(1200);
  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => setElapsed((prev) => prev + 100), 100);
    return () => window.clearInterval(id);
  }, [active]);
  return elapsed;
}

const KEY_OFFSETS: Record<string, number> = {
  ArrowRight: 1,
  ArrowLeft: -1,
  ArrowDown: 2,
  ArrowUp: -2,
};

function handleKindKeyNav(event: KeyboardEvent<HTMLButtonElement>, idx: number, total: number) {
  const parent = event.currentTarget.parentElement;
  if (!parent || total === 0) return;
  let nextIdx: number | null = null;
  if (event.key === "Home") nextIdx = 0;
  else if (event.key === "End") nextIdx = total - 1;
  else if (Object.hasOwn(KEY_OFFSETS, event.key))
    nextIdx = (idx + KEY_OFFSETS[event.key]! + total) % total;
  if (nextIdx === null) return;
  event.preventDefault();
  parent.querySelectorAll<HTMLButtonElement>("button")[nextIdx]?.focus();
}

function computeSummaryTotals(props: ReasoningSummaryProps, liveElapsedMs: number) {
  const kinds = aggregateKinds(props.steps, liveElapsedMs, props.kinds);
  const models = aggregateModels(props.models, props.steps, liveElapsedMs, props.kinds);
  const totalMs = props.steps.reduce((acc, s) => acc + computeStepMs(s, liveElapsedMs), 0);
  const totalTokens = models.reduce((acc, m) => acc + m.totalTokens, 0);
  const totalCost = models.reduce((acc, m) => acc + (m.model.cost ?? 0), 0);
  const sources = props.sources ?? [];
  return {
    kinds,
    models,
    totalMs,
    totalTokens,
    totalCost,
    sources,
    totalSourceCount: Math.max(sources.length, props.sourceCount ?? 0),
  };
}

function useReasoningSummaryState(props: ReasoningSummaryProps) {
  const hasRunning = Boolean(props.running || props.steps.some((s) => s.running));
  const liveElapsedMs = useLiveStepElapsed(hasRunning);
  const [lockedKind, setLockedKind] = useState<string | null>(null);
  const [hoverKind, setHoverKind] = useState<string | null>(null);
  const [hoverModel, setHoverModel] = useState<string | null>(null);
  const [expandedModelId, setExpandedModelId] = useState<string | null>(null);
  const [openPanel, setOpenPanel] = useState<"none" | "sources" | "steps">(
    props.defaultOpen ? "steps" : "none",
  );
  const [expandedStepId, setExpandedStepId] = useState<string | null>(null);
  const [metricMode, setMetricMode] = useState<ReasoningMetricMode>(
    props.defaultMetricMode ?? props.metricModes?.[0] ?? "time",
  );
  const [copied, setCopied] = useState(false);
  const totals = computeSummaryTotals(props, liveElapsedMs);

  return {
    ...totals,
    hasRunning,
    liveElapsedMs,
    lockedKind,
    setLockedKind,
    hoverKind,
    setHoverKind,
    hoverModel,
    setHoverModel,
    expandedModelId,
    setExpandedModelId,
    openPanel,
    setOpenPanel,
    expandedStepId,
    setExpandedStepId,
    metricMode,
    setMetricMode,
    copied,
    setCopied,
    focusKind: hoverKind ?? lockedKind,
    focusModel: hoverModel ?? expandedModelId,
  };
}

function useEscapeDismiss(rootRef: React.RefObject<HTMLElement | null>, onDismiss: () => void) {
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") onDismiss();
    };
    el.addEventListener("keydown", onKey);
    return () => el.removeEventListener("keydown", onKey);
  }, [rootRef, onDismiss]);
}

type SummaryState = ReturnType<typeof useReasoningSummaryState>;

function ReasoningSummaryTopBlock({
  props,
  st,
  onCopy,
}: {
  props: ReasoningSummaryProps;
  st: SummaryState;
  onCopy: () => void;
}) {
  return (
    <div data-slot="reasoning-summary-block">
      <ReasoningSummaryHeader
        agent={props.agent}
        running={st.hasRunning}
        totalMs={st.totalMs}
        totalTokens={st.totalTokens}
        totalCost={st.totalCost}
        showMetrics={Boolean(props.showMetrics)}
        metricModes={props.metricModes}
        metricMode={st.metricMode}
        onMetricModeChange={st.setMetricMode}
        copyable={Boolean(props.copyable)}
        copied={st.copied}
        onCopy={onCopy}
      />
      <ReasoningStepBar
        steps={props.steps}
        kinds={st.kinds}
        totalMs={st.totalMs}
        estimate={props.estimate}
        running={st.hasRunning}
        liveElapsedMs={st.liveElapsedMs}
        customKinds={props.kinds}
        focusKind={st.focusKind}
        focusModel={st.focusModel}
      />
      <ReasoningKindGrid
        kinds={st.kinds}
        customKinds={props.kinds}
        lockedKind={st.lockedKind}
        focusKind={st.focusKind}
        focusModel={st.focusModel}
        onToggleKind={(k) => st.setLockedKind(st.lockedKind === k ? null : k)}
        onHoverKind={st.setHoverKind}
        onKeyDown={(e, idx) => handleKindKeyNav(e, idx, st.kinds.length)}
      />
    </div>
  );
}

function ReasoningSummaryContent({
  props,
  st,
  baseId,
  onCopy,
}: {
  props: ReasoningSummaryProps;
  st: SummaryState;
  baseId: string;
  onCopy: () => void;
}) {
  return (
    <>
      <ReasoningSummaryTopBlock props={props} st={st} onCopy={onCopy} />
      <ReasoningModelsList
        models={st.models}
        metricMode={st.metricMode}
        expandedModelId={st.expandedModelId}
        focusKind={st.focusKind}
        focusModel={st.focusModel}
        baseId={baseId}
        onToggleModel={(id) => st.setExpandedModelId(st.expandedModelId === id ? null : id)}
        onHoverModel={st.setHoverModel}
      />
      <ReasoningFooterPanels
        baseId={baseId}
        sources={st.sources}
        totalSourceCount={st.totalSourceCount}
        steps={props.steps}
        models={props.models ?? []}
        customKinds={props.kinds}
        liveElapsedMs={st.liveElapsedMs}
        lockedKind={st.lockedKind}
        metricMode={st.metricMode}
        openPanel={st.openPanel}
        expandedStepId={st.expandedStepId}
        onTogglePanel={(p) => st.setOpenPanel(st.openPanel === p ? "none" : p)}
        onToggleStep={(id) => st.setExpandedStepId(st.expandedStepId === id ? null : id)}
      />
    </>
  );
}

export function ReasoningSummary(props: ReasoningSummaryProps) {
  const baseId = useId();
  const rootRef = useRef<HTMLElement | null>(null);
  const st = useReasoningSummaryState(props);
  useEscapeDismiss(rootRef, () => {
    st.setExpandedModelId(null);
    st.setOpenPanel("none");
    st.setLockedKind(null);
  });

  const handleCopy = () => {
    const md = buildSummaryMarkdown({
      totalMs: st.totalMs,
      steps: props.steps,
      models: st.models,
      sources: st.sources,
      customKinds: props.kinds,
      liveElapsedMs: st.liveElapsedMs,
    });
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText)
      void navigator.clipboard.writeText(md);
    props.onCopySummary?.(md);
    st.setCopied(true);
    window.setTimeout(() => st.setCopied(false), 1800);
  };

  return (
    <section
      ref={rootRef}
      data-slot="reasoning-summary"
      data-surface={props.surface ?? "clean"}
      className={cn("font-sans [&_*]:box-border", props.className)}
      {...extractSectionProps(props)}
    >
      <style>{reasoningSummaryStyles}</style>
      <ReasoningSummaryContent props={props} st={st} baseId={baseId} onCopy={handleCopy} />
      <p className="sr-only" aria-live="polite">
        {st.hasRunning
          ? "正在推理"
          : `推理完成，总耗时 ${formatDurationMs(st.totalMs, true)}，共 ${props.steps.length} 步`}
      </p>
    </section>
  );
}
